import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import console from 'node:console';
import process from 'node:process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { clearTimeout, setTimeout } from 'node:timers';
import { setTimeout as sleep } from 'node:timers/promises';
import { URL } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { createServer } from 'vite';

import {
  authoringTestCategory,
  getOrCreateLocalCategory,
} from './local-categories.mjs';

const appPort = Number(process.env.LEARNHUB_E2E_PORT ?? 5173);
assert.ok(Number.isInteger(appPort) && appPort >= 1024 && appPort <= 65535);
const root = `http://127.0.0.1:${appPort}`;
const backend =
  process.env.LEARNHUB_LOCAL_SUPABASE_URL ?? 'http://127.0.0.1:54321';
assert.match(backend, /^http:\/\/127\.0\.0\.1:\d+$/);
const chromePath =
  process.env.LEARNHUB_CHROME ??
  'C:/Program Files/Google/Chrome/Application/chrome.exe';
const axePath = process.env.LEARNHUB_AXE;
const publicKey = process.env.LEARNHUB_LOCAL_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.LEARNHUB_LOCAL_SUPABASE_SECRET_KEY;
const adminEmail = process.env.LEARNHUB_LOCAL_ADMIN_EMAIL;
assert.ok(publicKey && secretKey, 'Set both local Supabase keys.');
assert.ok(
  adminEmail,
  'Set LEARNHUB_LOCAL_ADMIN_EMAIL to the verified Admin fixture of this isolated stack.',
);
process.env.VITE_SUPABASE_URL = backend;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = publicKey;
const options = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const operator = createClient(backend, secretKey, options);
const anon = createClient(backend, publicKey, options);
const suffix = randomUUID().slice(0, 10);
const password = randomUUID() + 'Az#8';
const temporary = resolve(tmpdir());
const profile = await mkdtemp(join(temporary, 'learnhub-phase10-e2e-'));
let chrome,
  server,
  socket,
  serial = 0;
const inflight = new Map();
const browserExceptions = [];
let stage = 'start';
async function until(fn, label) {
  for (let i = 0; i < 300; i++) {
    const value = await fn();
    if (value) return value;
    await sleep(100);
  }
  throw new Error('Timed out: ' + label);
}
function cdp(method, params = {}) {
  return new Promise((ok, fail) => {
    const id = ++serial;
    const timer = setTimeout(() => {
      inflight.delete(id);
      fail(new Error('CDP timeout: ' + method));
    }, 15000);
    inflight.set(id, (msg) => {
      clearTimeout(timer);
      if (msg.error) fail(new Error('CDP: ' + method));
      else ok(msg.result);
    });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function js(expression) {
  const out = await cdp('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (out.exceptionDetails) throw new Error('UI evaluation error');
  return out.result.value;
}
async function goto(path) {
  await cdp('Page.navigate', { url: new URL(path, root).href });
}
async function checkViewports() {
  for (const width of [360, 390, 768, 1440]) {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await until(
      () =>
        js(
          `innerWidth === ${width} && document.documentElement.scrollWidth <= innerWidth`,
        ),
      `no horizontal overflow at ${width}px`,
    );
  }
}
async function view(path, title) {
  await until(
    () =>
      js(
        'location.pathname === ' +
          JSON.stringify(path) +
          ' && document.querySelector("main h1")?.textContent.trim() === ' +
          JSON.stringify(title),
      ),
    title,
  );
}
async function see(label) {
  await until(
    () =>
      js(
        'document.querySelector("main")?.textContent.includes(' +
          JSON.stringify(label) +
          ')',
      ),
    label,
  );
}
async function verifySkipLink() {
  await cdp('Page.bringToFront');
  assert.ok(
    await js(`(() => {
    const skip = document.querySelector('a[href="#main-content"]');
    skip?.focus();
    return document.activeElement === skip;
  })()`),
  );
  const key = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 };
  await cdp('Input.dispatchKeyEvent', { ...key, type: 'rawKeyDown' });
  await cdp('Input.dispatchKeyEvent', { ...key, type: 'char', text: '\r' });
  await cdp('Input.dispatchKeyEvent', { ...key, type: 'keyUp' });
  await until(
    () => js('document.activeElement?.id === "main-content"'),
    'skip link focus',
  );
}
async function checkAccessibility(label) {
  if (!axePath) return;
  await js(await readFile(axePath, 'utf8'));
  const result = await js(`globalThis.axe.run({runOnly:{type:'rule',values:[
    'color-contrast','landmark-one-main','label','aria-valid-attr-value','html-has-lang','page-has-heading-one'
  ]}}).then(({violations,incomplete})=>({violations:violations.map(x=>x.id),incomplete:incomplete.map(x=>x.id)}))`);
  console.log('axe ' + label + ' ' + JSON.stringify(result));
  assert.deepEqual(result.violations, []);
}
async function click(label) {
  await until(
    () =>
      js(
        '(() => {const dialog=document.querySelector("[role=alertdialog]");const target=[...(dialog?.querySelectorAll("button") ?? document.querySelectorAll("button, main a"))].find(node=>node.textContent.trim()===' +
          JSON.stringify(label) +
          ' && node.getClientRects().length && !node.disabled); if (!target) return false; if (target.getAttribute("role")==="tab") {target.focus();target.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true}));} else target.click(); return true;})()',
      ),
    label,
  );
}
async function put(name, value, byLabel = false) {
  const control = byLabel
    ? '[...document.querySelectorAll("main label")].find(x=>x.textContent.trim()===' +
      JSON.stringify(name) +
      ')?.control'
    : 'document.querySelector(' +
      JSON.stringify('main [name="' + name + '"]') +
      ')';
  await until(
    () =>
      js(
        '(() => {const field=' +
          control +
          '; if (!field || field.disabled) return false; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field),"value").set.call(field,' +
          JSON.stringify(value) +
          '); field.dispatchEvent(new Event(field.tagName==="SELECT"?"change":"input",{bubbles:true}));return true;})()',
      ),
    name,
  );
}
async function logIn(email) {
  await view('/login', 'Đăng nhập');
  await put('email', email);
  await put('password', password);
  await click('Đăng nhập');
}
async function rpc(client, name, args = {}) {
  const { data, error } = await client.rpc(name, args);
  assert.ok(!error, name + ' failed: ' + error?.code);
  return data;
}
async function actor(name, role) {
  const email = 'learnhub-e2e-' + name + '-' + suffix + '@gmail.com';
  const { data, error } = await operator.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: 'Demo ' + name + ' ' + suffix,
      requested_role: role,
      terms_version: 'learnhub-registration-v1',
    },
  });
  assert.ok(
    !error && data.user,
    'Local ' + role + ' fixture creation failed: ' + error?.code,
  );
  const client = createClient(backend, publicKey, options);
  assert.equal(
    (await client.auth.signInWithPassword({ email, password })).error,
    null,
  );
  const account = await rpc(client, 'get_my_profile');
  assert.equal(account.role, role);
  return { email, client, id: data.user.id, displayName: account.displayName };
}

async function adminSession() {
  const client = createClient(backend, publicKey, options);
  const link = await operator.auth.admin.generateLink({
    type: 'magiclink',
    email: adminEmail,
  });
  assert.ok(
    !link.error && link.data.properties,
    'Could not create local Admin test session',
  );
  const { data, error } = await client.auth.verifyOtp({
    email: adminEmail,
    token: link.data.properties.email_otp,
    type: 'magiclink',
  });
  assert.ok(
    !error && data.session,
    'Could not verify local Admin test session',
  );
  const account = await rpc(client, 'get_my_profile');
  assert.equal(account.role, 'admin');
  return { client, id: account.id, session: data.session };
}

async function useBrowserSession({ access_token, refresh_token }) {
  assert.equal(
    await js(
      'import("/src/services/supabase-client.ts").then(({getSupabaseClient})=>getSupabaseClient().auth.setSession(' +
        JSON.stringify({ access_token, refresh_token }) +
        ')).then(({error})=>error===null)',
    ),
    true,
  );
}

async function openMobileLink(destination) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: 375,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await until(
    () =>
      js(`(() => {
    const menu = document.querySelector('button[aria-label="Mở menu"]');
    if (!menu?.getClientRects().length) return false;
    menu.click();
    return true;
  })()`),
    'mobile navigation toggle',
  );
  await until(
    () =>
      js(`(() => {
    const dialog = document.querySelector('[role=dialog]');
    const target = [...(dialog?.querySelectorAll('nav a') ?? [])]
      .find(link => link.getAttribute('href') === ${JSON.stringify(destination)});
    if (!target) return false;
    target.click();
    return true;
  })()`),
    'mobile navigation link',
  );
  await until(
    () => js('!document.querySelector("[role=dialog]")'),
    'mobile navigation closes',
  );
  assert.ok(await js('document.documentElement.scrollWidth <= innerWidth'));
}
try {
  process.env.NODE_ENV = 'development';
  server = await createServer({
    logLevel: 'error',
    server: { host: '127.0.0.1', port: appPort, strictPort: true },
  });
  await server.listen();
  chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-background-networking',
      '--no-first-run',
      '--remote-debugging-port=0',
      '--user-data-dir=' + profile,
      'about:blank',
    ],
    { windowsHide: true, stdio: 'ignore' },
  );
  const port = await until(
    async () =>
      (
        await readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(
          () => '',
        )
      ).split(/\r?\n/)[0],
    'Chrome',
  );
  const targets = await (
    await globalThis.fetch('http://127.0.0.1:' + port + '/json/list')
  ).json();
  socket = new globalThis.WebSocket(
    targets.find((target) => target.type === 'page').webSocketDebuggerUrl,
  );
  await new Promise((ok, fail) => {
    socket.addEventListener('open', ok, { once: true });
    socket.addEventListener('error', fail, { once: true });
  });
  socket.addEventListener('message', (evt) => {
    const msg = JSON.parse(evt.data);
    if (msg.method === 'Runtime.exceptionThrown')
      browserExceptions.push(msg.params.exceptionDetails.text);
    const cb = inflight.get(msg.id);
    if (cb) {
      inflight.delete(msg.id);
      cb(msg);
    }
  });
  await cdp('Runtime.enable');
  stage = 'public forms';
  for (const [path, heading] of [
    ['/register/student', 'Đăng ký'],
    ['/register/instructor', 'Đăng ký giảng viên'],
    ['/register/admin', 'Đăng ký quản trị viên'],
    ['/login', 'Đăng nhập'],
  ]) {
    await goto(path);
    await view(path, heading);
    assert.equal(
      await js('document.querySelector("main select[name=role]") === null'),
      true,
    );
    await checkViewports();
  }

  stage = 'fixtures';
  const a = await actor('instructor-a', 'instructor');
  const b = await actor('instructor-b', 'instructor');
  const admin = await adminSession();
  const student = await actor('student', 'student');
  const otherStudent = await actor('student-b', 'student');
  const category = await getOrCreateLocalCategory(
    admin.client,
    authoringTestCategory,
  );
  const title = 'Khóa biên soạn ' + suffix;
  const create = '/instructor/courses/create';
  await goto(create);
  await logIn(a.email);
  await view(create, 'Tạo khóa học');
  await checkViewports();
  stage = 'draft';
  await click('Tạo bản nháp');
  await see('Nhập tiêu đề.');
  await put('title', title);
  await put('description', 'Khóa kiểm thử được tạo trong giao diện.');
  await put('categoryId', category.id);
  await put('level', 'beginner');
  await click('Tạo bản nháp');
  const edit = await until(
    () => js('location.pathname.endsWith("/edit") && location.pathname'),
    'editor redirect',
  );
  const id = edit.split('/')[3];
  const arg = { p_course_id: id };
  await view(edit, title);
  await see('Cần lưu thêm: ít nhất một bài có nội dung.');
  for (const width of [320, 375, 768, 1440]) {
    await cdp('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    assert.equal(
      await js('document.documentElement.scrollWidth > window.innerWidth'),
      false,
    );
  }
  stage = 'curriculum';
  await click('Nội dung');
  await click('Thêm chương');
  await put('title', 'Chương kiểm thử');
  await click('Lưu chương');
  await see('Chương kiểm thử');
  await click('Thêm bài học');
  await put('title', 'Bài học đầu');
  await put('duration', '60');
  await put('videoPath', 'https://example.invalid/clip.webm');
  await click('Lưu bài học');
  await see('Dùng đường dẫn MP4 hoặc WebM');
  await put('videoPath', '');
  await put('text', 'Văn bản bài học thuộc khóa kiểm thử.');
  await click('Lưu bài học');
  await see('Bài học đầu');
  await click('Thêm bài học');
  await put('title', 'Bài học thứ hai');
  await put('text', 'Văn bản bài thứ hai.');
  await click('Lưu bài học');
  await see('Bài học thứ hai');
  await until(
    () =>
      js(
        '(() => {const target=document.querySelector(\'button[aria-label="Đưa Bài học thứ hai lên"]\');if(!target || target.disabled)return false;target.click();return true;})()',
      ),
    'move lesson',
  );
  await until(
    async () =>
      (await rpc(a.client, 'get_owned_course', arg)).curriculum[0].lessons[0]
        .title === 'Bài học thứ hai',
    'saved order',
  );

  stage = 'quiz';
  await click('Quiz');
  await click('Thêm câu hỏi');
  await put('Tiêu đề quiz', 'Quiz biên soạn', true);
  await put('Ngưỡng đạt (%)', '75', true);
  await put('Nội dung câu 1', 'Câu hỏi kiểm thử', true);
  await put('Lựa chọn 1 câu 1', 'Đáp án A', true);
  await put('Lựa chọn 2 câu 1', 'Đáp án B', true);
  await click('Lưu quiz');
  await see('đúng một đáp án');
  await js(
    'document.querySelector(\'input[aria-label="Đáp án đúng: lựa chọn 1 câu 1"]\').click()',
  );
  await click('Lưu quiz');
  await see('Đã lưu quiz.');
  const quiz = await rpc(a.client, 'get_editable_quiz', arg);
  assert.equal(
    quiz.questions[0].correctOptionId,
    quiz.questions[0].options[0].id,
  );
  stage = 'review';
  await click('Gửi duyệt');
  await click('Xác nhận gửi duyệt');
  await see('Chờ duyệt');
  assert.equal(
    await js('Boolean(document.querySelector("main input[type=radio]"))'),
    false,
  );
  assert.equal((await anon.rpc('get_public_course', arg)).error?.code, 'PT404');
  const pending = await rpc(a.client, 'get_owned_course', arg);
  assert.equal(pending.status, 'pending_review');
  assert.equal(
    (
      await b.client.rpc('update_course', {
        ...arg,
        p_patch: { title: 'Foreign title' },
      })
    ).error?.code,
    'PT404',
  );
  assert.equal(
    (await b.client.rpc('get_editable_quiz', arg)).error?.code,
    'PT404',
  );
  console.log(
    'PASS draft creation, validation, lesson ordering, quiz, pending-review and no public projection.',
  );
  const draft = await rpc(a.client, 'create_course', {
    p_title: title + ' · Bản nháp',
  });
  const args = { p_q: title, p_page: 1, p_page_size: 1 };
  const oldest = await rpc(a.client, 'list_owned_courses', {
    ...args,
    p_sort: 'oldest',
  });
  const newest = await rpc(a.client, 'list_owned_courses', {
    ...args,
    p_sort: 'newest',
  });
  assert.equal(oldest.items[0].id, id);
  assert.equal(newest.items[0].id, draft.id);
  assert.equal(oldest.total, 2);
  assert.equal(
    (await rpc(b.client, 'list_owned_courses', { ...args, p_sort: 'oldest' }))
      .total,
    0,
  );
  assert.equal(
    (await a.client.rpc('list_owned_courses', { ...args, p_sort: 'invalid' }))
      .error?.code,
    'PT400',
  );

  stage = 'admin approval';
  await click('Đăng xuất');
  await goto('/admin/courses/' + id);
  await view('/login', 'Đăng nhập');
  await useBrowserSession(admin.session);
  await view('/admin/courses/' + id, title);
  await checkViewports();
  await click('Duyệt và xuất bản');
  await until(
    () =>
      js(`(() => {
        const dialog = document.querySelector('[role=alertdialog], [role=dialog]');
        const button = [...(dialog?.querySelectorAll('button') ?? [])]
          .find((item) => item.textContent.trim() === 'Xác nhận duyệt');
        const box = button?.getBoundingClientRect();
        return Boolean(box && button.contains(document.elementFromPoint(
          box.left + box.width / 2, box.top + box.height / 2
        )));
      })()`),
    'review action is above the portal background',
  );
  await click('Xác nhận duyệt');
  await see('Đã xuất bản');
  assert.equal((await rpc(anon, 'get_public_course', arg)).title, title);
  await openMobileLink('/admin/users?role=instructor');
  await view('/admin/users', 'Danh sách giảng viên');
  await goto('/admin/users?q=' + encodeURIComponent(student.displayName));
  await view('/admin/users', 'Quản lý người dùng');
  await see(student.displayName);
  await click('Khóa tài khoản');
  await click('Khóa tài khoản');
  await see('Bị khóa');
  assert.equal(
    (await student.client.rpc('get_my_profile')).error?.code,
    'PT403',
  );
  assert.equal(
    (
      await admin.client.rpc('set_instructor_access', {
        p_user_id: student.id,
        p_enabled: true,
      })
    ).error?.code,
    '42501',
  );
  assert.equal(
    (
      await admin.client.rpc('set_account_status', {
        p_user_id: admin.id,
        p_status: 'blocked',
      })
    ).error?.code,
    'PT404',
  );
  await click('Mở khóa tài khoản');
  await click('Mở khóa tài khoản');
  await see('Hoạt động');
  assert.equal((await rpc(student.client, 'get_my_profile')).role, 'student');

  stage = 'student enroll and lesson';
  await click('Đăng xuất');
  await goto('/courses?q=' + encodeURIComponent(title));
  await click(title);
  await view('/courses/' + id, title);
  await until(
    () =>
      js(
        'document.title === ' +
          JSON.stringify(title) +
          ' && document.querySelector(\'meta[name="description"]\')?.content.includes("Khóa kiểm thử")',
      ),
    'rendered public metadata',
  );
  await verifySkipLink();
  await click('Đăng nhập để ghi danh');
  await logIn(student.email);
  await view('/courses/' + id, title);
  await click('Ghi danh miễn phí');
  await click('Tiếp tục học');
  const lesson = await until(
    () => js('location.pathname.startsWith("/learn/") && location.pathname'),
    'learning URL',
  );
  await checkViewports();
  await cdp('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await until(
    () =>
      js(
        '(() => { const background = document.querySelector(".authenticated-background"); return background && getComputedStyle(background, "::before").animationName === "none"; })()',
      ),
    'portal respects reduced motion',
  );
  await cdp('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: 'dark' }],
  });
  await until(
    () =>
      js('getComputedStyle(document.documentElement).colorScheme === "dark"'),
    'portal dark scheme',
  );
  await cdp('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: 'light' }],
  });
  await until(
    () =>
      js('getComputedStyle(document.documentElement).colorScheme !== "dark"'),
    'portal light scheme',
  );
  await view(lesson, 'Bài học thứ hai');
  await see('0/2 bài hoàn thành');
  await click('Đánh dấu hoàn thành');
  await see('1/2 bài hoàn thành');
  assert.equal(
    await js(
      'document.querySelector("progress[aria-label=\\"Tiến độ khóa học\\"]").value',
    ),
    50,
  );
  await checkAccessibility('lesson');
  await cdp('Page.reload');
  await view(lesson, 'Bài học thứ hai');
  await see('1/2 bài hoàn thành');

  stage = 'student quiz and result';
  await click('Làm quiz của khóa học');
  await view('/quiz/' + quiz.id, 'Quiz biên soạn');
  await checkAccessibility('quiz');
  const publicQuiz = await rpc(student.client, 'get_quiz_for_student', {
    p_quiz_id: quiz.id,
  });
  assert.equal(JSON.stringify(publicQuiz).includes('correctOptionId'), false);
  await until(
    () =>
      js(
        '(() => {const option=[...document.querySelectorAll("main label")].find(x=>x.textContent.trim()==="Đáp án A"); if (!option) return false;option.click();return true;})()',
      ),
    'quiz answer',
  );
  await click('Nộp bài');
  await click('Xác nhận nộp');
  await view('/student/results', 'Kết quả học tập');
  await see('100%');
  const attempt = await until(
    () => js('new URLSearchParams(location.search).get("attempt")'),
    'persisted attempt URL',
  );
  await cdp('Page.reload');
  await view('/student/results', 'Kết quả học tập');
  await see('100%');
  const result = await rpc(student.client, 'get_my_result', {
    p_attempt_id: attempt,
  });
  assert.equal(result.score, 100);
  assert.equal(result.passed, true);
  assert.equal(
    (await otherStudent.client.rpc('get_my_result', { p_attempt_id: attempt }))
      .error?.code,
    'PT404',
  );
  assert.equal(
    (
      await otherStudent.client.rpc('get_quiz_for_student', {
        p_quiz_id: quiz.id,
      })
    ).error?.code,
    'PT404',
  );
  const ownerResults = await rpc(a.client, 'list_course_attempts', arg);
  assert.ok(
    ownerResults.items.some(
      (item) => item.id === attempt && item.score === 100 && !('email' in item),
    ),
  );
  assert.equal(
    (await b.client.rpc('list_course_attempts', arg)).error?.code,
    'PT404',
  );
  await openMobileLink('/student/my-courses');
  await view('/student/my-courses', 'Khóa học của tôi');
  await see(title);
  assert.equal(
    await js(
      'Boolean(document.querySelector("[data-portal=student] nav a[href^=\'/admin\']"))',
    ),
    false,
  );
  stage = 'instructor reports';
  await click('Đăng xuất');
  await goto('/instructor/courses/' + id + '/students');
  await logIn(a.email);
  await view('/instructor/courses/' + id + '/students', 'Học viên · ' + title);
  await see(student.displayName);
  await see('100% · Đạt');
  assert.equal(browserExceptions.length, 0, 'Unhandled browser exceptions');
  console.log(
    'PASS browser Instructor authoring → Admin approval → Student enrollment → 50% progress persists → server grades quiz → result persists.',
  );
} catch (error) {
  console.error(
    stage +
      ' | ' +
      (error instanceof Error ? error.message : 'Verification failed'),
  );
  process.exitCode = 1;
} finally {
  if (socket?.readyState === globalThis.WebSocket.OPEN) {
    socket.send(JSON.stringify({ id: ++serial, method: 'Browser.close' }));
    socket.close();
  }
  if (chrome) {
    for (let i = 0; i < 20 && chrome.exitCode === null; i++) await sleep(100);
    if (chrome.exitCode === null) chrome.kill();
  }
  if (server) await server.close();
  if (
    dirname(profile) === temporary &&
    /[\\/]learnhub-phase10-e2e-[^\\/]+$/.test(profile)
  )
    await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(
      () => {},
    );
}
