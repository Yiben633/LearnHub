import assert from 'node:assert/strict';
import process from 'node:process';
import console from 'node:console';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout, clearTimeout } from 'node:timers';
import { setTimeout as delay } from 'node:timers/promises';

import { createClient } from '@supabase/supabase-js';

const endpoint = process.env.LEARNHUB_EVENT_QA_URL;
const mailbox = process.env.LEARNHUB_EVENT_QA_MAILBOX;
const publicKey = process.env.LEARNHUB_EVENT_QA_PUBLIC_KEY;
const secretKey = process.env.LEARNHUB_EVENT_QA_SECRET_KEY;
const container = process.env.LEARNHUB_EVENT_QA_DB_CONTAINER;
assert.match(endpoint ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(mailbox ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(container, 'supabase_db_learnhub-v515-qa');
assert.ok(publicKey && secretKey);

const suffix = randomUUID().slice(0, 8);
const password = `Local-only-${randomUUID()}-Aa8!`;
const email = (role) => `learnhub-v515-${role}-${suffix}@gmail.com`;
const options = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const makeClient = (key = publicKey) => createClient(endpoint, key, options);
const operator = makeClient(secretKey);
const guest = makeClient();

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

function ok({ data, error }, action) {
  assert.ok(!error, `${action}: ${error?.code ?? error?.status}`);
  return data;
}

async function deny(operation, code) {
  const { error } = await operation;
  assert.ok(error, 'Expected server denial');
  if (code) assert.equal(error.code, code);
}

async function account(role) {
  ok(
    await operator.auth.admin.createUser({
      email: email(role),
      password,
      email_confirm: true,
      user_metadata: {
        full_name: `Local ${role}`,
        requested_role: role,
        terms_version: 'learnhub-registration-v1',
      },
    }),
    `create ${role}`,
  );
  const client = makeClient();
  ok(
    await client.auth.signInWithPassword({ email: email(role), password }),
    `sign in ${role}`,
  );
  const { data: session } = await client.auth.getSession();
  assert.ok(session.session?.access_token);
  await client.realtime.setAuth(session.session.access_token);
  assert.equal(
    ok(await client.rpc('get_my_profile'), `profile ${role}`).role,
    role,
  );
  return client;
}

async function mailCode(address) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const response = await globalThis.fetch(`${mailbox}/api/v1/messages`);
    assert.ok(response.ok);
    const { messages } = await response.json();
    const message = messages?.find(({ To }) =>
      To.some(({ Address }) => Address === address),
    );
    if (message) {
      const body = await (
        await globalThis.fetch(`${mailbox}/api/v1/message/${message.ID}`)
      ).json();
      assert.doesNotMatch(body.HTML ?? '', /ConfirmationURL|TokenHash|<a\b/i);
      const code = body.HTML?.match(/>\s*(\d{8})\s*</)?.[1];
      assert.ok(code, 'Expected eight-digit signup OTP');
      return code;
    }
    await delay(250);
  }
  assert.fail('Mailpit did not receive signup OTP');
}

async function signupOtp(role) {
  const address = `learnhub-v515-otp-${role}-${suffix}@gmail.com`;
  const client = makeClient();
  const signup = ok(
    await client.auth.signUp({
      email: address,
      password,
      options: {
        data: {
          full_name: `OTP ${role}`,
          requested_role: role,
          terms_version: 'learnhub-registration-v1',
        },
      },
    }),
    `signup ${role}`,
  );
  assert.equal(signup.session, null);
  const code = await mailCode(address);
  const verified = ok(
    await client.auth.verifyOtp({ email: address, token: code, type: 'email' }),
    `verify OTP ${role}`,
  );
  assert.ok(verified.session?.access_token);
  assert.equal(
    ok(await client.rpc('get_my_profile'), `verified profile ${role}`).role,
    role,
  );
}

const admin = makeClient();
const rootEmail = db(
  'select admin_email from private.registration_settings where singleton;',
);
if (rootEmail) {
  assert.match(rootEmail, /^learnhub-v515-root-[a-f0-9]+@gmail\.com$/);
  const link = ok(
    await operator.auth.admin.generateLink({
      type: 'magiclink',
      email: rootEmail,
    }),
    'root link',
  );
  ok(
    await admin.auth.verifyOtp({
      email: rootEmail,
      token: link.properties.email_otp,
      type: 'magiclink',
    }),
    'root login',
  );
} else {
  const rootId = randomUUID();
  db(
    `select private.configure_registration('${email('root')}', true); select private.authorize_admin_identity('${rootId}');`,
  );
  ok(
    await operator.auth.admin.createUser({
      id: rootId,
      email: email('root'),
      password,
      email_confirm: true,
    }),
    'create root',
  );
  assert.equal(db(`select private.bootstrap_admin('${rootId}');`), 't');

  ok(
    await admin.auth.signInWithPassword({ email: email('root'), password }),
    'sign in root',
  );
}
const rootId = (await admin.auth.getUser()).data.user.id;
assert.equal(
  ok(await admin.rpc('get_my_profile'), 'root profile').role,
  'admin',
);
const student = await account('student');
const instructor = await account('instructor');

const read = async (client, label) =>
  ok(await client.from('event_theme_settings').select('*').single(), label);
const initial = await read(student, 'student theme');
const version = initial.version;
assert.equal(initial.active_theme, 'default');
assert.equal((await read(instructor, 'instructor theme')).version, version);
await deny(guest.from('event_theme_settings').select('*'));
for (const client of [student, instructor]) {
  await deny(
    client
      .from('event_theme_settings')
      .update({ active_theme: 'tet' })
      .eq('id', 1),
    '42501',
  );
  await deny(
    client.rpc('set_event_theme', {
      p_theme: 'tet',
      p_expected_version: version,
    }),
    'PT403',
  );
}

const events = { student: [], instructor: [] };
async function subscribe(client, role) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${role} realtime timeout`)),
      12000,
    );
    const channel = client
      .channel(`event-theme-${role}-${suffix}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'event_theme_settings' },
        ({ new: row }) => events[role].push(row),
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timer);
          resolve(channel);
        }
        if (status === 'CHANNEL_ERROR') {
          clearTimeout(timer);
          reject(new Error(`${role} realtime error`));
        }
      });
  });
}
const channels = await Promise.all([
  subscribe(student, 'student'),
  subscribe(instructor, 'instructor'),
]);
try {
  // A joined channel may precede registration of its Postgres Changes filter.
  await delay(5000);
  const changed = ok(
    await admin.rpc('set_event_theme', {
      p_theme: 'tet',
      p_expected_version: version,
    }),
    'activate tet',
  );
  assert.equal(changed.version, version + 1);
  assert.equal(changed.active_theme, 'tet');
  await deny(
    admin.rpc('set_event_theme', {
      p_theme: 'halloween',
      p_expected_version: version,
    }),
    'PT409',
  );
  await deny(
    admin.rpc('set_event_theme', {
      p_theme: 'unknown',
      p_expected_version: version + 1,
    }),
    'PT400',
  );
  for (
    let attempt = 0;
    attempt < 40 &&
    (events.student.length === 0 || events.instructor.length === 0);
    attempt++
  )
    await delay(250);
  assert.equal(events.student.at(-1)?.active_theme, 'tet');
  assert.equal(events.instructor.at(-1)?.active_theme, 'tet');
  assert.equal(
    (await read(student, 'student after realtime')).version,
    version + 1,
  );
  const disabled = ok(
    await admin.rpc('set_event_theme', {
      p_theme: 'default',
      p_expected_version: version + 1,
    }),
    'disable event',
  );
  assert.equal(disabled.version, version + 2);
  assert.equal(
    (await read(instructor, 'instructor after disable')).active_theme,
    'default',
  );
  assert.equal(
    db(
      `select count(*) from private.event_theme_audit where version in (${version + 1},${version + 2}) and changed_by = '${rootId}';`,
    ),
    '2',
  );
} finally {
  await Promise.all(channels.map((channel) => channel.unsubscribe()));
  await Promise.all([
    student.realtime.disconnect(),
    instructor.realtime.disconnect(),
  ]);
}

if (process.argv.includes('--browser')) {
  const { verifyPortals } = await import('./event-theme-browser.mjs');
  await verifyPortals({ admin, student, instructor }, endpoint, publicKey);
}
if (process.argv.includes('--signup-otp')) {
  await signupOtp('student');
  await signupOtp('instructor');
  console.log('PASS signup OTP');
}
assert.equal(
  db(
    "select count(*) from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'event_theme_settings';",
  ),
  '1',
);
if (process.argv.includes('--lesson-files')) {
  assert.equal(
    db(
      "select count(*) from storage.buckets where id = 'lesson-files' and public = false;",
    ),
    '1',
  );
  console.log('PASS lesson-files bucket');
}
console.log('PASS local event themes: roles, RLS, version, audit, Realtime');
