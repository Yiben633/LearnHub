import { createClient } from 'npm:@supabase/supabase-js@2.119.2';
import jpeg from 'npm:jpeg-js@0.4.4';

const edge = 320;
const limit = 1024 * 1024;
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const configuration = {
  auth: { persistSession: false, autoRefreshToken: false },
};

function reply(status: number) {
  return Response.json({ ok: status === 200 }, { status, headers });
}

function expectedFrame(bytes: Uint8Array) {
  let start = 2;
  // Check the baseline frame dimensions before allocating pixels.
  while (start + 3 < bytes.length && bytes[start] === 0xff) {
    while (start < bytes.length && bytes[start] === 0xff) start += 1;
    if (start + 2 >= bytes.length) return false;
    const marker = bytes[start++];
    const length = (bytes[start] << 8) | bytes[start + 1];
    if (length < 2 || start + length > bytes.length || marker === 0xda)
      return false;
    if (marker === 0xc0) {
      if (length < 8) return false;
      const height = (bytes[start + 3] << 8) | bytes[start + 4];
      const width = (bytes[start + 5] << 8) | bytes[start + 6];
      return height === edge && width === edge;
    }
    start += length;
  }
  return false;
}

async function normalize(request: Request): Promise<Uint8Array | null> {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'image/jpeg')
    return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(limit);
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value.byteLength > limit - size) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, size);
    size += value.byteLength;
  }
  if (
    size < 4 ||
    bytes[0] !== 0xff ||
    bytes[1] !== 0xd8 ||
    bytes[size - 2] !== 0xff ||
    bytes[size - 1] !== 0xd9
  )
    return null;

  const input = bytes.subarray(0, size);
  if (!expectedFrame(input)) return null;
  try {
    const raster = jpeg.decode(input, {
      useTArray: true,
      tolerantDecoding: false,
      maxResolutionInMP: 0.2,
      maxMemoryUsageInMB: 32,
    });
    if (raster.width !== edge || raster.height !== edge) return null;
    return jpeg.encode({ data: raster.data, width: edge, height: edge }, 86)
      .data;
  } catch {
    return null;
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS')
    return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return reply(405);
  const auth = request.headers.get('Authorization');
  const token = auth?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply(401);

  const url = Deno.env.get('SUPABASE_URL');
  const publicKey = Deno.env.get('SUPABASE_ANON_KEY');
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !publicKey || !secret) return reply(503);

  const caller = createClient(url, publicKey, {
    ...configuration,
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const {
    data: { user },
    error: authError,
  } = await caller.auth.getUser(token);
  if (authError || !user || !user.email_confirmed_at || user.is_anonymous)
    return reply(401);
  // The same session must also resolve to an active profile before decode/upload.
  const { data: profile, error: profileError } =
    await caller.rpc('get_my_profile');
  if (profileError || !profile || profile.id !== user.id) return reply(403);

  const image = await normalize(request).catch(() => null);
  if (!image) return reply(422);
  const path = `${user.id}/avatar/${crypto.randomUUID()}.jpg`;
  const service = createClient(url, secret, configuration);
  const { error: uploadError } = await service.storage
    .from('avatars')
    .upload(path, image, {
      contentType: 'image/jpeg',
      cacheControl: '0',
      upsert: false,
    });
  const ownedObjects = caller.storage.from('avatars');
  if (uploadError) {
    await ownedObjects.remove([path]).catch(() => {});
    return reply(503);
  }
  const { data: changed, error: commitError } = await service.rpc(
    'commit_verified_avatar',
    {
      p_actor: user.id,
      p_path: path,
    },
  );
  if (commitError) {
    // A lossy response can hide a successful commit; caller RLS protects that path.
    await ownedObjects.remove([path]).catch(() => {});
    return reply(commitError.code === 'PT403' ? 403 : 503);
  }
  if (
    typeof changed?.previousPath === 'string' &&
    changed.previousPath !== path
  ) {
    await ownedObjects.remove([changed.previousPath]).catch(() => {});
  }
  return Response.json({ path }, { headers });
});
