import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { URL } from 'node:url';

import { createClient } from '@supabase/supabase-js';

const endpoint = process.env.LEARNHUB_U03_URL ?? 'http://127.0.0.1:56321';
const mailbox = process.env.LEARNHUB_U03_MAILBOX ?? 'http://127.0.0.1:56324';
const container =
  process.env.LEARNHUB_U03_DB_CONTAINER ??
  'supabase_db_learnhub-u03-audit-recheck';
assert.match(endpoint, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(mailbox, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(container, /^supabase_db_learnhub-(u03|u07)-[a-z0-9-]+$/);
const publishableKey = process.env.LEARNHUB_U03_PUBLISHABLE_KEY;
const secretKey = process.env.LEARNHUB_U03_SECRET_KEY;
assert.ok(
  publishableKey && secretKey,
  'Load the keys from the isolated U03 stack.',
);
const password = randomUUID() + 'Az#8';
const run = randomUUID().slice(0, 8);
const reserved = `learnhub-u03-owner-${run}@gmail.com`;
const settings = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const guest = createClient(endpoint, publishableKey, settings);
const operator = createClient(endpoint, secretKey, settings);
const newClient = () => createClient(endpoint, publishableKey, settings);

function db(sql) {
  return execFileSync(
    'docker',
    [
      'exec',
      '-i',
      container,
      'psql',
      '-XAtq',
      '-v',
      'ON_ERROR_STOP=1',
      '-U',
      'postgres',
      '-d',
      'postgres',
    ],
    {
      input: sql,
      encoding: 'utf8',
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  ).trim();
}

function value(response, action) {
  assert.ok(
    !response.error,
    `${action}: ${response.error?.code ?? response.error?.status}`,
  );
  return response.data;
}

async function deny(request, code) {
  const { error } = await request;
  assert.ok(error, 'Expected denial');
  if (code) assert.equal(error.code, code);
}

async function rpc(client, name, params = {}) {
  return value(await client.rpc(name, params), name);
}

async function confirmFromMailpit(email) {
  for (let attempt = 0; attempt < 45; attempt++) {
    const { messages } = await (
      await globalThis.fetch(`${mailbox}/api/v1/messages`)
    ).json();
    const message = messages?.find(({ To }) =>
      To.some(({ Address }) => Address === email),
    );
    if (message) {
      const body = await (
        await globalThis.fetch(`${mailbox}/api/v1/message/${message.ID}`)
      ).json();
      const link =
        body.Text?.match(
          /https?:\/\/[^\s<>]+\/auth\/v1\/verify\?[^\s<>]+/,
        )?.[0] ??
        body.HTML?.match(
          /https?:\/\/[^"<>]+\/auth\/v1\/verify\?[^"<>]+/,
        )?.[0]?.replaceAll('&amp;', '&');
      assert.ok(link, 'Confirmation link missing in local SMTP message.');
      const target = new URL(link);
      assert.equal(target.origin, endpoint);
      const response = await globalThis.fetch(target, { redirect: 'manual' });
      assert.ok(
        response.status >= 300 && response.status < 400,
        'Expected confirmation redirect.',
      );
      assert.ok(
        !response.headers.get('location')?.includes('error='),
        'Confirmation was rejected.',
      );
      return;
    }
    await delay(500);
  }
  assert.fail('Confirmation mail did not arrive in isolated Mailpit.');
}

async function publicAccount(label, role) {
  const email = `learnhub-u03-${label}-${run}@gmail.com`;
  const client = newClient();
  const { user, session } = value(
    await client.auth.signUp({
      email,
      password,
      options: { data: { full_name: label, requested_role: role } },
    }),
    'Public signup',
  );
  assert.ok(user);
  assert.equal(session, null);
  await deny(
    client.auth.signInWithPassword({ email, password }),
    'email_not_confirmed',
  );
  await confirmFromMailpit(email);
  value(
    await client.auth.signInWithPassword({ email, password }),
    'Sign in after email confirmation',
  );
  const profile = await rpc(client, 'get_my_profile');
  assert.deepEqual(
    [profile.id, profile.role, profile.accountStatus],
    [user.id, role, 'active'],
  );
  return { client, email, id: user.id };
}

async function fixture(label, role) {
  const email = `learnhub-u03-fixture-${label}-${run}@gmail.com`;
  // An already-verified test identity, used for the additional isolation actors.
  const { user } = value(
    await operator.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: label },
    }),
    'Fixture account',
  );
  assert.ok(user);
  db(`update public.profiles set role='${role}' where id='${user.id}';`);
  const client = newClient();
  value(
    await client.auth.signInWithPassword({ email, password }),
    'Fixture sign in',
  );
  assert.equal((await rpc(client, 'get_my_profile')).role, role);
  return { client, email, id: user.id };
}

db(`select private.configure_registration('${reserved}', false);`);
await deny(
  guest.auth.signUp({
    email: `learnhub-u03-disabled-${run}@gmail.com`,
    password,
    options: { data: { requested_role: 'instructor' } },
  }),
);
db(`select private.configure_registration('${reserved}', true);`);
await deny(
  guest.auth.signUp({
    email: reserved,
    password,
    options: { data: { learnhub_admin_bootstrap: true } },
  }),
);
await deny(
  guest.auth.signUp({
    email: `learnhub-u03-admin-intent-${run}@gmail.com`,
    password,
    options: { data: { requested_role: 'admin' } },
  }),
);
await deny(
  guest.auth.signUp({
    email: `learnhub-u03-invalid-domain-${run}@example.test`,
    password,
    options: { data: { requested_role: 'student' } },
  }),
);

const student = await publicAccount('student-a', 'student');
const instructor = await publicAccount('instructor-a', 'instructor');
const studentB = await fixture('student-b', 'student');
const instructorB = await fixture('instructor-b', 'instructor');
const authorizedAdminId = randomUUID();
db(`select private.configure_registration('${studentB.email}', true);`);
assert.throws(() =>
  db(`select private.authorize_admin_identity('${authorizedAdminId}');`),
);
assert.throws(() => db(`select private.bootstrap_admin('${studentB.id}');`));
assert.equal((await rpc(studentB.client, 'get_my_profile')).role, 'student');
db(`select private.configure_registration('${reserved}', true);`);
db(`select private.authorize_admin_identity('${authorizedAdminId}');`);
const { user: adminIdentity } = value(
  await operator.auth.admin.createUser({
    id: authorizedAdminId,
    email: reserved,
    password,
  }),
  'Trusted pending Admin identity',
);
assert.ok(adminIdentity && !adminIdentity.email_confirmed_at);
assert.equal(adminIdentity.id, authorizedAdminId);
assert.throws(() =>
  db(`select private.bootstrap_admin('${adminIdentity.id}');`),
);
value(
  await guest.auth.resend({ type: 'signup', email: reserved }),
  'Send Admin confirmation',
);
await confirmFromMailpit(reserved);
assert.equal(db(`select private.bootstrap_admin('${adminIdentity.id}');`), 't');
assert.equal(db(`select private.bootstrap_admin('${adminIdentity.id}');`), 'f');
const admin = newClient();
value(
  await admin.auth.signInWithPassword({ email: reserved, password }),
  'Admin sign in',
);
assert.equal((await rpc(admin, 'get_my_profile')).role, 'admin');
assert.equal(
  db(
    "select count(*) from private.account_authority_audit where action='bootstrap_admin';",
  ),
  '1',
);
await deny(
  admin.rpc('set_account_status', {
    p_user_id: adminIdentity.id,
    p_status: 'blocked',
  }),
  'PT404',
);
await deny(
  admin.rpc('set_instructor_access', {
    p_user_id: adminIdentity.id,
    p_enabled: false,
  }),
  '42501',
);
await deny(
  admin.auth.updateUser({ email: `learnhub-u03-other-${run}@gmail.com` }),
);
assert.throws(() =>
  db(`update auth.users set deleted_at=now() where id='${adminIdentity.id}';`),
);
await deny(student.client.auth.updateUser({ email: reserved }));
assert.throws(() =>
  db(`update public.profiles set role='admin' where id='${student.id}';`),
);
console.log(
  'PASS Mailpit confirmations, trusted and idempotent Admin provisioning, reserved email and singleton',
);

value(
  await student.client.auth.updateUser({
    data: { requested_role: 'instructor', role: 'admin' },
  }),
  'Edit non-authoritative metadata',
);
await newClient().auth.signUp({
  email: student.email,
  password,
  options: { data: { requested_role: 'instructor' } },
});
assert.equal((await rpc(student.client, 'get_my_profile')).role, 'student');
await deny(
  student.client
    .from('profiles')
    .update({ role: 'admin', account_status: 'blocked' })
    .eq('id', student.id),
  '42501',
);
await deny(
  student.client.rpc('set_account_status', {
    p_user_id: instructor.id,
    p_status: 'blocked',
  }),
  'PT403',
);
await deny(guest.rpc('get_my_profile'), '42501');
assert.deepEqual(
  value(
    await studentB.client.from('profiles').select('id').eq('id', student.id),
    'Other profile scoped',
  ),
  [],
);
assert.equal(
  (
    await rpc(student.client, 'update_my_profile', {
      p_display_name: 'U03 test profile',
    })
  ).displayName,
  'U03 test profile',
);

const category = await rpc(admin, 'save_category', {
  p_name: `U03 audit ${run}`,
});
const course = await rpc(instructor.client, 'create_course', {
  p_title: 'U03 isolated course',
  p_description: 'Synthetic content for the authorization suite.',
  p_category_id: category.id,
  p_level: 'beginner',
});
const args = { p_course_id: course.id };
const mediaPath = `${course.id}/v1/authority-test.mp4`;
value(
  await operator.storage
    .from('lesson-media')
    .upload(mediaPath, Buffer.from([0, 0, 0, 8, 102, 116, 121, 112]), {
      contentType: 'video/mp4',
    }),
  'Local private media fixture',
);
const section = await rpc(instructor.client, 'save_section', {
  ...args,
  p_title: 'Section',
});
const lesson = await rpc(instructor.client, 'save_lesson', {
  ...args,
  p_section_id: section.id,
  p_title: 'Lesson',
  p_duration_seconds: 60,
  p_text: 'Private text.',
  p_video_path: mediaPath,
});
const questionId = randomUUID();
const answerId = randomUUID();
const quiz = await rpc(instructor.client, 'save_course_quiz', {
  ...args,
  p_title: 'Test quiz',
  p_passing_score: 50,
  p_questions: [
    {
      id: questionId,
      text: 'Question?',
      correctOptionId: answerId,
      options: [
        { id: answerId, text: 'First' },
        { id: randomUUID(), text: 'Second' },
      ],
    },
  ],
});
await deny(guest.rpc('get_public_course', args), 'PT404');
await deny(instructorB.client.rpc('get_owned_course', args), 'PT404');
await deny(instructorB.client.rpc('get_editable_quiz', args), 'PT404');
await deny(
  instructor.client.rpc('decide_course_review', {
    ...args,
    p_review_round: 1,
    p_decision: 'approve',
  }),
  'PT403',
);
await rpc(instructor.client, 'submit_course_for_review', args);
await rpc(admin, 'decide_course_review', {
  ...args,
  p_review_round: 1,
  p_decision: 'approve',
});
assert.equal((await rpc(guest, 'get_public_course', args)).id, course.id);
await rpc(student.client, 'enroll_in_course', args);
const lessonArgs = { ...args, p_lesson_id: lesson.id };
await rpc(student.client, 'complete_lesson', lessonArgs);
await deny(studentB.client.rpc('get_learning_lesson', lessonArgs));
await deny(guest.rpc('get_learning_lesson', lessonArgs), '42501');
assert.deepEqual(
  value(
    await studentB.client
      .from('enrollments')
      .select('id')
      .eq('user_id', student.id),
    'Other enrollment scoped',
  ),
  [],
);
assert.deepEqual(
  value(
    await studentB.client
      .from('lesson_progress')
      .select('lesson_id')
      .eq('user_id', student.id),
    'Other progress scoped',
  ),
  [],
);
await deny(student.client.rpc('get_editable_quiz', args), 'PT403');
await deny(
  student.client
    .from('quiz_attempts')
    .update({ score: 100 })
    .eq('user_id', student.id),
  '42501',
);
await deny(
  student.client.schema('private').from('quiz_answer_keys').select('*'),
);
const quizArgs = { p_quiz_id: quiz.id };
const delivery = await rpc(student.client, 'get_quiz_for_student', quizArgs);
assert.equal(JSON.stringify(delivery).includes('correctOptionId'), false);
await deny(studentB.client.rpc('get_quiz_for_student', quizArgs));
const submission = {
  ...quizArgs,
  p_submission_id: randomUUID(),
  p_answers: [{ questionId, optionId: answerId }],
};
const attempt = await rpc(student.client, 'submit_quiz', submission);
assert.equal(attempt.score, 100);
assert.deepEqual(await rpc(student.client, 'submit_quiz', submission), attempt);
assert.equal((await rpc(studentB.client, 'list_my_results')).total, 0);
const signMedia = (client) =>
  client.storage.from('lesson-media').createSignedUrl(mediaPath, 60);
value(
  await signMedia(student.client),
  'Signed lesson media for enrolled student',
);
await deny(signMedia(studentB.client));
console.log(
  'PASS public projection, profile grants, A/B isolation, review and protected quiz keys',
);

await rpc(admin, 'set_account_status', {
  p_user_id: student.id,
  p_status: 'blocked',
});
await deny(student.client.rpc('get_my_profile'), 'PT403');
await deny(student.client.rpc('get_learning_lesson', lessonArgs), 'PT403');
await deny(signMedia(student.client));
await deny(student.client.rpc('submit_quiz', submission), 'PT403');
assert.deepEqual(
  value(await student.client.from('enrollments').select('id'), 'Blocked reads'),
  [],
);
await rpc(admin, 'set_account_status', {
  p_user_id: student.id,
  p_status: 'active',
});
await rpc(student.client, 'get_learning_lesson', lessonArgs);
db(`update auth.users set email_confirmed_at=null where id='${student.id}';`);
await deny(student.client.rpc('get_learning_lesson', lessonArgs), 'PT403');
assert.deepEqual(
  value(
    await student.client.from('profiles').select('id'),
    'Unverified old token reads',
  ),
  [],
);
db(`delete from public.profiles where id='${studentB.id}';`);
await deny(studentB.client.rpc('get_my_profile'), 'PT404');
assert.equal(
  db(`select private.repair_student_profile('${studentB.id}');`),
  't',
);
assert.equal(
  db(`select private.repair_student_profile('${studentB.id}');`),
  'f',
);
assert.equal((await rpc(studentB.client, 'get_my_profile')).role, 'student');
// Keep email verification intact to exercise the deletion check independently.
db(`update auth.users set deleted_at=now() where id='${studentB.id}';`);
await deny(studentB.client.rpc('get_my_profile'), 'PT403');
assert.deepEqual(
  value(
    await studentB.client.from('profiles').select('id'),
    'Deleted auth identity',
  ),
  [],
);
await deny(
  admin.rpc('set_instructor_access', {
    p_user_id: studentB.id,
    p_enabled: true,
  }),
  '42501',
);
await deny(
  admin.rpc('set_instructor_access', {
    p_user_id: instructor.id,
    p_enabled: false,
  }),
  '42501',
);
await rpc(admin, 'set_account_status', {
  p_user_id: instructor.id,
  p_status: 'blocked',
});
await deny(instructor.client.rpc('get_owned_course', args), 'PT403');
await rpc(admin, 'set_account_status', {
  p_user_id: instructor.id,
  p_status: 'active',
});
assert.equal(
  (await rpc(instructor.client, 'get_my_profile')).role,
  'instructor',
);
await rpc(instructor.client, 'get_owned_course', args);
console.log(
  'PASS blocked/unverified/revoked existing sessions, explicit missing-profile repair',
);
