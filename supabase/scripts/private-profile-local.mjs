import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { URL } from 'node:url';

import { createClient } from '@supabase/supabase-js';

const {
  LEARNHUB_U14_URL: url,
  LEARNHUB_U14_DB_CONTAINER: container,
  LEARNHUB_U14_PUBLIC: publicKey,
  LEARNHUB_U14_OPERATOR: operatorKey,
  LEARNHUB_U14_ADMIN_EMAIL: adminEmail,
  LEARNHUB_U14_ADMIN_PASSWORD: adminPassword,
} = process.env;
assert.match(url ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(
  container ?? '',
  /^supabase_db_learnhub-u(?:12|14|17)-[a-z0-9-]+$/,
);
assert.ok(publicKey && operatorKey && adminEmail && adminPassword);

function client(key = publicKey) {
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function ok(result, label) {
  assert.ok(
    !result.error,
    `${label}: ${result.error?.code ?? result.error?.status}`,
  );
  return result.data;
}

async function denied(result, code) {
  const { error } = await result;
  assert.ok(error, 'Expected denial');
  if (code) assert.equal(error.code, code);
}

async function login(email, password) {
  const sdk = client();
  const { user } = ok(
    await sdk.auth.signInWithPassword({ email, password }),
    'login',
  );
  return { sdk, id: user.id };
}

const operator = client(operatorKey);
const runId = randomUUID().slice(0, 12);
const password = `local-only-${randomUUID()}-Aa8!`;
async function provision(label, role) {
  const email = `learnhub-u14-${label}-${runId}@gmail.com`;
  ok(
    await operator.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        requested_role: role,
        terms_version: 'learnhub-registration-v1',
        full_name: `Local ${label}`,
      },
    }),
    'create fixture',
  );
  return login(email, password);
}

const student = await provision('one', 'student');
const other = await provision('two', 'student');
const teacher = await provision('instructor', 'instructor');
const admin = await login(adminEmail, adminPassword);
const guest = client();
const course = randomUUID(),
  section = randomUUID(),
  lesson = randomUUID();
execFileSync(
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
    input: `insert into public.courses (id,instructor_id,title,description,level,status,review_round,submitted_at,published_at)
    values ('${course}','${teacher.id}','Local U14 course','Local profile fixture','beginner','published',1,now(),now());
    insert into public.sections (id,course_id,title,position) values ('${section}','${course}','Local section',1);
    insert into public.lessons (id,section_id,course_id,title,content,position) values ('${lesson}','${section}','${course}','Local lesson','Fixture',1);
    insert into public.enrollments (user_id,course_id) values ('${student.id}','${course}');
    insert into public.lesson_progress (enrollment_id,user_id,course_id,lesson_id)
      select id,user_id,course_id,'${lesson}' from public.enrollments where user_id='${student.id}' and course_id='${course}';`,
    stdio: ['pipe', 'pipe', 'pipe'],
  },
);

function save(actor, role, values) {
  return actor.sdk.rpc('save_my_profile_details', {
    p_role: role,
    p_display_name: 'Tên thử U14',
    p_details: values,
  });
}

async function read(actor) {
  return ok(
    await actor.sdk.rpc('get_my_profile_details'),
    'read private detail',
  );
}

await denied(guest.rpc('get_my_profile_details'));
await denied(
  guest.rpc('save_my_profile_details', {
    p_role: 'student',
    p_display_name: 'Anonymous',
    p_details: {},
  }),
);
await denied(save(student, 'instructor', {}), 'PT403');
await denied(save(teacher, 'student', {}), 'PT403');
await denied(save(admin, 'admin', {}), 'PT403');
await denied(
  admin.sdk.rpc('update_my_profile', { p_display_name: 'Changed' }),
  'PT403',
);
await denied(
  save(student, 'student', {
    role: 'admin',
    user_id: other.id,
    account_status: 'active',
    email_confirmed_at: '2000-01-01',
  }),
  'PT400',
);
await denied(save(student, 'student', { birth_date: '2026-02-31' }), 'PT400');
await denied(save(student, 'student', { phone: '+12' }), 'PT400');
await denied(save(teacher, 'instructor', { experience_years: 81 }), 'PT400');
await denied(save(teacher, 'instructor', { experience_years: '5' }), 'PT400');
await denied(
  save(teacher, 'instructor', { website: 'javascript:alert(1)' }),
  'PT400',
);
await denied(
  save(teacher, 'instructor', { website: 'https://user@example.com' }),
  'PT400',
);

const privateSchool = `Local school ${runId}`;
const privateOffice = `Local office ${runId}`;
ok(
  await save(student, 'student', {
    school: privateSchool,
    phone: '+84 901 555 123',
    birth_date: '2001-02-03',
  }),
  'save student',
);
ok(
  await save(teacher, 'instructor', {
    organization: privateOffice,
    experience_years: 4,
    website: 'https://portfolio.example.edu/about',
  }),
  'save instructor',
);
const studentFreshSession = await login(
  `learnhub-u14-one-${runId}@gmail.com`,
  password,
);
const saved = await read(studentFreshSession);
assert.equal(saved.details.school, privateSchool);
assert.deepEqual(saved.stats, {
  enrolled: 1,
  completedLessons: 1,
  quizAttempts: 0,
});
assert.equal((await read(other)).details.school ?? null, null);
assert.equal((await read(teacher)).details.organization, privateOffice);
assert.equal((await read(teacher)).stats.learners, 1);
assert.deepEqual((await read(admin)).details, {});
assert.deepEqual((await read(admin)).stats, {});
assert.deepEqual(
  ok(
    await other.sdk.from('profiles').select('id').eq('id', student.id),
    'cross-account row',
  ),
  [],
);
await denied(
  other.sdk.from('profiles').update({ role: 'admin' }).eq('id', other.id),
);
await denied(
  student.sdk.schema('private').from('student_profiles').select('*'),
);
const catalog = ok(
  await guest.rpc('get_public_course', { p_course_id: course }),
  'public catalog',
);
assert.equal(catalog.instructorName, 'Tên thử U14');
assert.ok(!JSON.stringify(catalog).includes(privateOffice));
assert.ok(!JSON.stringify(catalog).includes(privateSchool));

ok(
  await save(student, 'student', {
    school: null,
    birth_date: null,
    phone: null,
  }),
  'clear optional fields',
);
assert.equal((await read(studentFreshSession)).details.school, null);

const pixels = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a/k0AAAAASUVORK5CYII=',
  'base64',
);
const cover = `${student.id}/cover/${randomUUID()}.png`;
const storage = (actor) => actor.sdk.storage.from('avatars');
await denied(
  storage(other).upload(cover, pixels, { contentType: 'image/png' }),
);
ok(
  await storage(student).upload(cover, pixels, { contentType: 'image/png' }),
  'own upload',
);
await denied(
  other.sdk.rpc('set_my_profile_media', { p_kind: 'cover', p_path: cover }),
  'PT403',
);
await denied(storage(other).createSignedUrl(cover, 60));
await denied(
  admin.sdk.rpc('set_my_profile_media', { p_kind: 'cover' }),
  'PT403',
);
ok(
  await student.sdk.rpc('set_my_profile_media', {
    p_kind: 'cover',
    p_path: cover,
  }),
  'set own cover',
);
assert.equal((await read(studentFreshSession)).coverPath, cover);
const signature = ok(
  await storage(student).createSignedUrl(cover, 60),
  'sign own cover',
);
assert.equal(new URL(signature.signedUrl).origin, url);
assert.ok((await globalThis.fetch(signature.signedUrl)).ok);
ok(await storage(student).remove([cover]), 'try deleting referenced object');
assert.ok((await globalThis.fetch(signature.signedUrl)).ok);
ok(
  await student.sdk.rpc('set_my_profile_media', { p_kind: 'cover' }),
  'remove cover reference',
);
assert.equal((await read(studentFreshSession)).coverPath, null);
ok(await storage(student).remove([cover]), 'remove unreferenced object');
assert.ok(!(await globalThis.fetch(signature.signedUrl)).ok);

console.log(
  'PASS U14 regression: role fields, durable updates, real stats, catalog projection, identity write denial and owner-only cover storage',
);
