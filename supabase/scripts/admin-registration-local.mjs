import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { URL, URLSearchParams } from 'node:url';

import { createClient } from '@supabase/supabase-js';

const {
  LEARNHUB_U11_URL: endpoint,
  LEARNHUB_U11_MAILBOX: mailbox,
  LEARNHUB_U11_DB_CONTAINER: container,
  LEARNHUB_U11_PUBLISHABLE_KEY: publicKey,
  LEARNHUB_U11_SECRET_KEY: secretKey,
  LEARNHUB_U11_FIXTURE: fixture,
} = process.env;
assert.match(endpoint ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(mailbox ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(container ?? '', /^supabase_db_learnhub-u(?:11|17)-[a-z0-9-]+$/);
assert.match(fixture ?? '', /^[a-z0-9]{12,40}$/);
assert.ok(publicKey && secretKey);
const password = `Local-only-${fixture}-Aa8!`;
const email = (role) => `learnhub-u11-${role}-${fixture}@gmail.com`;
const terms = 'learnhub-registration-v1';
const makeClient = (key = publicKey) =>
  createClient(endpoint, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
const guest = makeClient();
const operator = makeClient(secretKey);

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
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  ).trim();
}

function ok(response, context) {
  assert.ok(
    !response.error,
    `${context}: ${response.error?.code ?? response.error?.status}`,
  );
  return response.data;
}

async function deny(promise, code, message) {
  const { error } = await promise;
  assert.ok(error, 'Expected denial');
  if (code) assert.equal(error.code, code);
  if (message) assert.equal(error.message, message);
}

async function confirm(address) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const result = await globalThis.fetch(`${mailbox}/api/v1/messages`);
    assert.ok(result.ok);
    const { messages } = await result.json();
    const item = messages?.find(({ To }) =>
      To.some(({ Address }) => Address === address),
    );
    if (item) {
      const { Text, HTML } = await (
        await globalThis.fetch(`${mailbox}/api/v1/message/${item.ID}`)
      ).json();
      const appLink = HTML?.match(/href="([^"]+\/auth\/confirm#[^"]+)"/)?.[1];
      if (appLink) {
        const url = new URL(appLink.replaceAll('&amp;', '&'));
        assert.match(url.origin, /^http:\/\/127\.0\.0\.1:\d+$/);
        const params = new URLSearchParams(url.hash.slice(1));
        const token_hash = params.get('token_hash');
        assert.ok(token_hash && params.get('type') === 'signup');
        const verified = ok(
          await makeClient().auth.verifyOtp({ token_hash, type: 'signup' }),
          'verify signup template',
        );
        assert.ok(verified.session);
        return;
      }
      const link =
        Text?.match(/https?:\/\/[^\s<>]+\/auth\/v1\/verify\?[^\s<>]+/)?.[0] ??
        HTML?.match(
          /https?:\/\/[^"<>]+\/auth\/v1\/verify\?[^"<>]+/,
        )?.[0]?.replaceAll('&amp;', '&');
      assert.ok(link, 'Expected local confirmation link');
      const url = new URL(link);
      assert.equal(url.origin, endpoint);
      const response = await globalThis.fetch(url, { redirect: 'manual' });
      assert.ok(response.status >= 300 && response.status < 400);
      assert.ok(!response.headers.get('location')?.includes('error='));
      return;
    }
    await delay(500);
  }
  assert.fail('No confirmation received in local Mailpit');
}

async function signIn(role) {
  const client = makeClient();
  const result = ok(
    await client.auth.signInWithPassword({ email: email(role), password }),
    `login ${role}`,
  );
  assert.ok(result.session);
  return { client, user: result.user, session: result.session };
}

function signup(address, role, accepted = true) {
  return guest.auth.signUp({
    email: address,
    password,
    options: {
      data: {
        requested_role: role,
        ...(accepted && { terms_version: terms }),
      },
    },
  });
}

async function prepareAccounts(acceptTerms) {
  const root = randomUUID();
  db(
    `select private.configure_registration('${email('root')}', true); select private.authorize_admin_identity('${root}');`,
  );
  ok(
    await operator.auth.admin.createUser({
      id: root,
      email: email('root'),
      password,
    }),
    'provision root',
  );
  ok(
    await guest.auth.resend({ type: 'signup', email: email('root') }),
    'send root confirmation',
  );
  await confirm(email('root'));
  assert.equal(db(`select private.bootstrap_admin('${root}');`), 't');
  for (const role of ['student', 'instructor']) {
    ok(
      await operator.auth.admin.createUser({
        email: email(role),
        password,
        email_confirm: true,
        user_metadata: {
          requested_role: role,
          ...(acceptTerms && { terms_version: terms }),
        },
      }),
      `create legacy ${role} fixture`,
    );
  }
  console.log(
    'PASS fixtures: verified root bootstrapped and Student/Instructor created',
  );
}

async function verifyU11() {
  const root = await signIn('root');
  const student = await signIn('student');
  const instructor = await signIn('instructor');
  for (const [actor, role] of [
    [root, 'admin'],
    [student, 'student'],
    [instructor, 'instructor'],
  ]) {
    assert.equal(
      ok(await actor.client.rpc('get_my_profile'), 'effective role').role,
      role,
    );
  }
  assert.equal(
    db(
      'select root_admin_id from private.registration_settings where singleton',
    ),
    root.user.id,
  );
  await deny(signup(email('unsigned'), 'student', false));
  await deny(signup(email('unsignedadmin'), 'admin', false));
  await deny(signup(`${email('root').split('@')[0]}+alias@gmail.com`, 'admin'));
  await deny(signup(`learnhub-u11-domain-${fixture}@example.test`, 'student'));
  const duplicate = ok(
    await signup(email('student'), 'admin'),
    'duplicate generic response',
  );
  assert.equal(duplicate.session, null);
  assert.equal(
    db(`select count(*) from auth.users where email = '${email('student')}'`),
    '1',
  );
  assert.equal(
    db(
      `select count(*) from private.admin_registration_requests where user_id = '${student.user.id}'`,
    ),
    '0',
  );
  assert.equal(
    ok(await student.client.rpc('get_my_profile'), 'retained student role')
      .role,
    'student',
  );

  for (const [application, decision] of [
    ['approve', 'approve'],
    ['reject', 'reject'],
  ]) {
    const { user, session } = ok(
      await signup(email(application), 'admin'),
      'submit application',
    );
    assert.ok(user);
    assert.equal(session, null);
    const args = { p_user_id: user.id, p_decision: decision };
    await deny(root.client.rpc('decide_admin_registration', args), 'PT403');
    await deny(
      makeClient().auth.signInWithPassword({
        email: email(application),
        password,
      }),
      'email_not_confirmed',
    );
    await confirm(email(application));
    const applicant = await signIn(application);
    await deny(
      applicant.client.rpc('get_my_profile'),
      'PT403',
      'Admin request pending',
    );
    assert.equal(
      db(`select count(*) from public.profiles where id = '${user.id}'`),
      '0',
    );
    await deny(
      applicant.client
        .from('profiles')
        .update({ role: 'admin' })
        .eq('id', user.id),
    );
    for (const actor of [
      guest,
      applicant.client,
      student.client,
      instructor.client,
    ]) {
      await deny(actor.rpc('list_admin_registration_requests'));
      await deny(actor.rpc('decide_admin_registration', args));
    }
    ok(
      await applicant.client.auth.updateUser({
        data: { role: 'admin', requested_role: 'student' },
      }),
      'metadata update',
    );
    await deny(
      applicant.client.rpc('get_my_profile'),
      'PT403',
      'Admin request pending',
    );
    const queue = ok(
      await root.client.rpc('list_admin_registration_requests'),
      'list confirmed requests',
    );
    assert.ok(
      queue.items.some(
        (item) => item.id === user.id && item.email === email(application),
      ),
    );

    if (decision === 'approve') {
      db(
        `update auth.sessions set created_at = now() - interval '20 minutes' where user_id = '${root.user.id}'`,
      );
      await deny(
        root.client.rpc('decide_admin_registration', args),
        'PT403',
        'Recent administrator session required',
      );
      db(
        `update auth.sessions set created_at = now() where user_id = '${root.user.id}'`,
      );
    }
    const status = decision === 'approve' ? 'approved' : 'rejected';
    assert.equal(
      ok(
        await root.client.rpc('decide_admin_registration', args),
        'review decision',
      ).status,
      status,
    );
    await deny(root.client.rpc('decide_admin_registration', args), 'PT409');
    assert.equal(
      db(
        `select count(*) from private.account_authority_audit where subject_id = '${user.id}' and actor_id = '${root.user.id}' and action = '${decision}_admin_request'`,
      ),
      '1',
    );
    if (decision === 'approve')
      assert.equal(
        ok(await applicant.client.rpc('get_my_profile'), 'approved role').role,
        'admin',
      );
    else
      await deny(
        applicant.client.rpc('get_my_profile'),
        'PT403',
        'Admin request rejected',
      );
  }
  console.log(
    'PASS U11: migration preserves roles, real local confirmation, pending isolation, duplicate denial effects, freshness, approval/rejection and audit',
  );
}

async function verifyBannedAdmin() {
  const root = await signIn('root');
  const approved = await signIn('approve');
  assert.equal(
    ok(await approved.client.rpc('get_my_profile'), 'approved profile').role,
    'admin',
  );
  await deny(
    operator.auth.admin.updateUserById(root.user.id, { ban_duration: '1h' }),
  );
  assert.equal(
    ok(await root.client.rpc('get_my_profile'), 'root profile').role,
    'admin',
  );
  ok(
    await operator.auth.admin.updateUserById(approved.user.id, {
      ban_duration: '1h',
    }),
    'ban approved test Admin',
  );
  try {
    await deny(approved.client.rpc('get_my_profile'), 'PT403');
    await deny(
      approved.client.rpc('list_admin_registration_requests'),
      'PT403',
    );
    await deny(
      makeClient().auth.signInWithPassword({
        email: email('approve'),
        password,
      }),
      'user_banned',
    );
  } finally {
    ok(
      await operator.auth.admin.updateUserById(approved.user.id, {
        ban_duration: 'none',
      }),
      'unban approved test Admin',
    );
  }
  console.log(
    'PASS Auth ban revokes effective Admin access for an already issued session',
  );
}

assert.ok(
  ['prepare-v2', 'prepare-v3', 'verify-u11', 'verify-approved-ban'].includes(
    process.argv[2],
  ),
);
if (process.argv[2].startsWith('prepare-'))
  await prepareAccounts(process.argv[2] === 'prepare-v3');
else if (process.argv[2] === 'verify-approved-ban') await verifyBannedAdmin();
else await verifyU11();
