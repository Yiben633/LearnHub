import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

import { createClient } from '@supabase/supabase-js';

const {
  LEARNHUB_U15_URL: url,
  LEARNHUB_U15_PUBLIC: publicKey,
  LEARNHUB_U15_OPERATOR: operatorKey,
  LEARNHUB_U15_ADMIN_EMAIL: adminEmail,
  LEARNHUB_U15_ADMIN_PASSWORD: adminPassword,
  LEARNHUB_U15_JPEG: fixturePath,
  LEARNHUB_U15_SMALL_JPEG: smallFixturePath,
} = process.env;
assert.match(url ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
assert.ok(
  publicKey &&
    operatorKey &&
    adminEmail &&
    adminPassword &&
    fixturePath &&
    smallFixturePath,
);

function client(key = publicKey) {
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function ok(response, label) {
  assert.ok(
    !response.error,
    `${label}: ${response.error?.code ?? response.error?.status}`,
  );
  return response.data;
}

async function login(email, password) {
  const sdk = client();
  const { user, session } = ok(
    await sdk.auth.signInWithPassword({ email, password }),
    'local login',
  );
  return {
    sdk,
    id: user.id,
    token: session.access_token,
    storage: sdk.storage.from('avatars'),
  };
}

const operator = client(operatorKey);
async function provision(role) {
  const email = `learnhub-u15-${role}-${randomUUID().slice(0, 12)}@gmail.com`;
  const password = `local-${randomUUID()}Aa#9`;
  ok(
    await operator.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        requested_role: role,
        terms_version: 'learnhub-registration-v1',
      },
    }),
    'create synthetic identity',
  );
  return login(email, password);
}

const student = await provision('student');
const instructor = await provision('instructor');
const admin = await login(adminEmail, adminPassword);
const fixture = await readFile(fixturePath);
const small = await readFile(smallFixturePath);
const metadata = Buffer.from('learnhub-u15-marker');
const marker = Buffer.concat([
  Buffer.from([0xff, 0xfe, 0, metadata.length + 2]),
  metadata,
]);
const withMetadata = Buffer.concat([
  fixture.subarray(0, 2),
  marker,
  fixture.subarray(2),
]);

function upload(actor, bytes, contentType = 'image/jpeg') {
  return globalThis.fetch(`${url}/functions/v1/profile-avatar`, {
    method: 'POST',
    body: bytes,
    headers: {
      apikey: publicKey,
      'Content-Type': contentType,
      ...(actor && { Authorization: `Bearer ${actor.token}` }),
    },
  });
}

async function current(actor) {
  return ok(await actor.sdk.rpc('get_my_profile'), 'read current avatar')
    .avatarPath;
}

async function replace(actor, image) {
  const response = await upload(actor, image);
  assert.equal(response.status, 200, 'Verified upload');
  const { path } = await response.json();
  assert.match(path, new RegExp(`^${actor.id}/avatar/[a-f0-9-]+\\.jpg$`));
  assert.equal(await current(actor), path);
  return path;
}

assert.equal((await upload(null, fixture)).status, 401);
const initial = await replace(student, withMetadata);
const originalLink = ok(
  await student.storage.createSignedUrl(initial, 90),
  'sign avatar',
).signedUrl;
const normalized = await globalThis.fetch(originalLink);
assert.equal(
  normalized.headers.get('content-type')?.split(';')[0],
  'image/jpeg',
);
assert.ok(!Buffer.from(await normalized.arrayBuffer()).includes(metadata));

for (const bad of [
  Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  fixture.subarray(0, 20),
  small,
  Buffer.alloc(1024 * 1024 + 1),
]) {
  assert.equal((await upload(student, bad)).status, 422);
  assert.equal(await current(student), initial);
}
assert.equal((await upload(student, fixture, 'image/png')).status, 422);
assert.equal(await current(student), initial);
assert.ok((await globalThis.fetch(originalLink)).ok);

assert.ok(
  (
    await student.storage.upload(
      `${student.id}/avatar/${randomUUID()}.jpg`,
      fixture,
      { contentType: 'image/jpeg' },
    )
  ).error,
);
assert.ok((await instructor.storage.createSignedUrl(initial, 30)).error);
assert.ok((await admin.storage.createSignedUrl(initial, 30)).error);
assert.ok(
  (
    await student.sdk.rpc('set_my_profile_media', {
      p_kind: 'avatar',
      p_path: initial,
    })
  ).error,
);
assert.ok(
  (
    await admin.sdk.rpc('commit_verified_avatar', {
      p_actor: student.id,
      p_path: initial,
    })
  ).error,
);
await admin.storage.remove([initial]);
assert.ok((await globalThis.fetch(originalLink)).ok);

const expiringLink = ok(
  await student.storage.createSignedUrl(initial, 1),
  'short signed URL',
).signedUrl;
await delay(2200);
assert.ok(!(await globalThis.fetch(expiringLink)).ok);
assert.ok((await globalThis.fetch(originalLink)).ok);

const latest = await replace(student, fixture);
assert.notEqual(latest, initial);
assert.ok(!(await globalThis.fetch(originalLink)).ok);
for (const actor of [instructor, admin]) await replace(actor, fixture);
const latestLink = ok(
  await student.storage.createSignedUrl(latest, 30),
  'sign replacement',
).signedUrl;
await student.storage.remove([latest]);
assert.ok((await globalThis.fetch(latestLink)).ok);
ok(
  await student.sdk.rpc('set_my_profile_media', { p_kind: 'avatar' }),
  'clear avatar',
);
assert.equal(await current(student), null);
ok(await student.storage.remove([latest]), 'delete unreferenced avatar');
assert.ok(!(await globalThis.fetch(latestLink)).ok);

console.log(
  'PASS U15: verified JPEG, private paths for three roles, expiry, rejection retains avatar, replace and clear',
);
