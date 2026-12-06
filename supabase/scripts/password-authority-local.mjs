import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { randomUUID } from 'node:crypto';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
import { URL } from 'node:url';

import { createClient } from '@supabase/supabase-js';

const {
  LEARNHUB_U16_URL: endpoint,
  LEARNHUB_U16_MAILBOX: mailbox,
  LEARNHUB_U16_SITE: site,
  LEARNHUB_U16_DB_CONTAINER: container,
  LEARNHUB_U16_PUBLISHABLE_KEY: publicKey,
  LEARNHUB_U16_SECRET_KEY: secretKey,
} = process.env;
for (const url of [endpoint, mailbox, site]) {
  assert.match(url ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
}
assert.match(container ?? '', /^supabase_db_learnhub-u(?:16|17)-[a-z0-9-]+$/);
assert.ok(publicKey && secretKey);
const fixture = randomUUID();
const email = `learnhub-u16-${fixture}@gmail.com`;
const password = (stage) => `Local-only-${fixture}-Aa8!${stage}`;
const client = (flowType = 'implicit', key = publicKey) =>
  createClient(endpoint, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
      flowType,
    },
  });
function ok({ error, data }, label) {
  assert.ok(!error, `${label}: ${error?.code ?? error?.status}`);
  return data;
}
function denied({ error }, label, expected) {
  assert.ok(error, `${label}: provider accepted the request`);
  if (expected) assert.equal(error.code, expected, label);
  return error.code;
}
function db(sql) {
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
      input: sql,
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );
}
const seen = new Set();
async function mail(recipient = email) {
  for (let attempt = 0; attempt < 45; attempt++) {
    const { messages } = await (
      await globalThis.fetch(`${mailbox}/api/v1/messages`)
    ).json();
    const item = messages?.find(
      ({ ID, To }) =>
        !seen.has(ID) && To.some(({ Address }) => Address === recipient),
    );
    if (item) {
      seen.add(item.ID);
      return (
        await globalThis.fetch(`${mailbox}/api/v1/message/${item.ID}`)
      ).json();
    }
    await delay(300);
  }
  assert.fail('No Mailpit message for fixture');
}
const codeFrom = ({ HTML }) => {
  const code = HTML?.match(/<strong>(\d{6,10})<\/strong>/)?.[1];
  assert.ok(code, 'Message is missing the provider code');
  return code;
};
const wrongCode = (code) => (code.startsWith('0') ? '1' : '0') + code.slice(1);
const operator = client('implicit', secretKey);
const primary = client();
const idPattern = /^[0-9a-f-]{36}$/;
db(
  "select private.configure_registration('learnhub-u16-root-fixture@gmail.com', true);",
);
const { user } = ok(
  await operator.auth.admin.createUser({
    email,
    password: password(0),
    email_confirm: true,
    user_metadata: {
      requested_role: 'student',
      terms_version: 'learnhub-registration-v1',
    },
  }),
  'create synthetic Student',
);
assert.match(user.id, idPattern);

try {
  const { session } = ok(
    await primary.auth.signInWithPassword({ email, password: password(0) }),
    'login',
  );
  denied(
    await primary.auth.updateUser({ password: password(1) }),
    'fresh session missing current password',
  );
  denied(
    await primary.auth.updateUser({
      password: password(1),
      current_password: password(-1),
    }),
    'fresh session wrong current password',
  );
  ok(
    await primary.auth.updateUser({
      password: password(1),
      current_password: password(0),
    }),
    'fresh session omitted nonce',
  );
  ok(
    await primary.auth.updateUser({
      password: password(2),
      current_password: password(1),
      nonce: '000000',
    }),
    'fresh session incorrect nonce ignored',
  );
  console.log(
    'PASS fresh: current password enforced; nonce omitted or incorrect accepted',
  );

  const sessionId = JSON.parse(
    Buffer.from(session.access_token.split('.')[1], 'base64url').toString(),
  ).session_id;
  assert.match(sessionId, idPattern);
  db(
    `update auth.sessions set created_at = now() - interval '25 hours' where id = '${sessionId}';`,
  );
  denied(
    await primary.auth.updateUser({
      password: password(3),
      current_password: password(2),
    }),
    'aged session missing nonce',
    'reauthentication_needed',
  );
  ok(await primary.auth.reauthenticate(), 'request native nonce');
  const nonce = codeFrom(await mail());
  denied(
    await primary.auth.updateUser({
      password: password(3),
      current_password: password(2),
      nonce: wrongCode(nonce),
    }),
    'aged wrong nonce',
    'reauthentication_not_valid',
  );
  ok(
    await primary.auth.updateUser({
      password: password(3),
      current_password: password(2),
      nonce,
    }),
    'aged valid nonce',
  );
  console.log(
    `PASS aged: absent and invalid nonce denied, valid Mailpit nonce accepted (${nonce.length} digits)`,
  );

  const profile = client();
  const redirectTo = `${site}/reset-password`;
  ok(
    await profile.auth.resetPasswordForEmail(email, { redirectTo }),
    'profile recovery request',
  );
  const recovery = codeFrom(await mail());
  assert.equal(recovery.length, 6);
  denied(
    await profile.auth.resetPasswordForEmail(email, { redirectTo }),
    'immediate profile resend',
    'over_email_send_rate_limit',
  );
  denied(
    await profile.auth.verifyOtp({
      type: 'recovery',
      email,
      token: wrongCode(recovery),
    }),
    'invalid recovery code',
    'otp_expired',
  );
  db(
    `update auth.users set recovery_sent_at = now() - interval '11 minutes' where id = '${user.id}';`,
  );
  denied(
    await profile.auth.verifyOtp({ type: 'recovery', email, token: recovery }),
    'expired recovery code',
    'otp_expired',
  );
  ok(
    await profile.auth.resetPasswordForEmail(email, { redirectTo }),
    'profile resend after elapsed interval',
  );
  const reissued = codeFrom(await mail());
  const verified = ok(
    await profile.auth.verifyOtp({ type: 'recovery', email, token: reissued }),
    'verify recovery OTP',
  );
  assert.equal(verified.session?.user.id, user.id);
  assert.equal(
    ok(
      await profile.auth.getUser(verified.session.access_token),
      'validate recovery identity',
    ).user.id,
    user.id,
  );
  ok(
    await profile.auth.updateUser({ password: password(4) }),
    'update through native recovery',
  );
  denied(
    await client().auth.verifyOtp({ type: 'recovery', email, token: reissued }),
    'replayed OTP',
    'otp_expired',
  );
  const otherSession = ok(
    await client().auth.signInWithPassword({ email, password: password(4) }),
    'second browser session',
  ).session;
  ok(
    await profile.auth.signOut({ scope: 'global' }),
    'revoke all refresh sessions from the recovery session',
  );
  denied(
    await client().auth.refreshSession({
      refresh_token: otherSession.refresh_token,
    }),
    'revoke second browser refresh token',
  );
  denied(
    await client().auth.signInWithPassword({ email, password: password(3) }),
    'old password',
  );
  ok(
    await client().auth.signInWithPassword({ email, password: password(4) }),
    'new password',
  );
  console.log(
    'PASS recovery: six digits, wrong/expired/replayed denied, rate limit and resend, new password and global refresh revocation',
  );

  db(
    `update auth.users set recovery_sent_at = now() - interval '2 minutes' where id = '${user.id}';`,
  );
  const legacy = client('pkce');
  ok(
    await legacy.auth.resetPasswordForEmail(email, {
      redirectTo: `${site}/auth/callback`,
    }),
    'legacy PKCE request',
  );
  const legacyMail = await mail();
  const link = legacyMail.HTML?.match(
    /href="([^"]+\/auth\/v1\/verify\?[^"]+)"/,
  )?.[1]?.replaceAll('&amp;', '&');
  assert.ok(link, 'Legacy mail is missing its verification link');
  assert.equal(new URL(link).origin, endpoint);
  const callback = new URL(
    (await globalThis.fetch(link, { redirect: 'manual' })).headers.get(
      'location',
    ),
  );
  assert.equal(callback.origin, site);
  assert.equal(callback.pathname, '/auth/callback');
  const pkce = callback.searchParams.get('code');
  assert.ok(pkce);
  const data = ok(
    await legacy.auth.exchangeCodeForSession(pkce),
    'legacy PKCE exchange',
  );
  assert.equal(data.user?.id, user.id);
  ok(
    await legacy.auth.updateUser({ password: password(5) }),
    'legacy recovery update',
  );
  ok(await legacy.auth.signOut({ scope: 'global' }), 'legacy signout');
  console.log('PASS legacy PKCE email link, exchange, update and signout');
} finally {
  ok(await operator.auth.admin.deleteUser(user.id), 'remove isolated fixture');
}

for (const role of ['student', 'instructor', 'admin']) {
  const recipient = `learnhub-u16-${role}-${fixture}@gmail.com`;
  const anonymous = client();
  const signup = ok(
    await anonymous.auth.signUp({
      email: recipient,
      password: password(role),
      options: {
        data: {
          requested_role: role,
          terms_version: 'learnhub-registration-v1',
        },
      },
    }),
    `signup ${role}`,
  );
  assert.equal(signup.session, null);
  const id = signup.user?.id;
  assert.match(id ?? '', idPattern);
  try {
    const message = await mail(recipient);
    const href = message.HTML?.match(
      /href="([^"]+\/auth\/confirm#[^"]+)"/,
    )?.[1];
    assert.ok(href, 'Signup retains its separate confirmation link');
    const link = new URL(href.replaceAll('&amp;', '&'));
    assert.equal(link.origin, site);
    const hash = new URL(`?${link.hash.slice(1)}`, site).searchParams;
    assert.equal(hash.get('type'), 'signup');
    const token_hash = hash.get('token_hash');
    assert.ok(token_hash);
    const verifier = client();
    const verified = ok(
      await verifier.auth.verifyOtp({ type: 'signup', token_hash }),
      `confirm ${role}`,
    );
    assert.equal(verified.session?.user.id, id);
    const profile = await verifier.rpc('get_my_profile');
    if (role === 'admin') {
      denied(profile, 'pending admin profile', 'PT403');
      denied(
        await verifier.rpc('get_admin_dashboard'),
        'pending admin dashboard',
        'PT403',
      );
    } else {
      assert.equal(ok(profile, 'read confirmed role').role, role);
    }
    denied(
      await client().auth.verifyOtp({ type: 'signup', token_hash }),
      'signup token replay',
      'otp_expired',
    );
  } finally {
    if (role === 'admin')
      db(
        `delete from private.admin_registration_requests where user_id = '${id}';`,
      );
    ok(
      await operator.auth.admin.deleteUser(id),
      'remove isolated signup fixture',
    );
  }
}
console.log(
  'PASS signup templates and sessions: Student, Instructor, pending Admin and replay denial',
);
