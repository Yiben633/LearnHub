// @vitest-environment node

import { runInNewContext } from 'node:vm';

import { describe, expect, it, vi } from 'vitest';

import workerSource from '../../build/service-worker.js?raw';

const origin = 'https://learnhub.invalid';
const cacheName = 'learnhub-static-current';
const asset = '/assets/app-test.js';

function startWorker() {
  const addAll = vi
    .fn<(requests: Request[]) => Promise<void>>()
    .mockResolvedValue();
  const remove = vi.fn().mockResolvedValue(true);
  const claim = vi.fn().mockResolvedValue(undefined);
  const network = vi.fn<(request: Request) => Promise<Response>>();
  const match = vi.fn().mockResolvedValue(undefined);
  type WorkerEvent = {
    request?: Request;
    waitUntil?: (work: Promise<unknown>) => void;
    respondWith?: (work: Promise<Response>) => void;
  };
  const listeners = new Map<string, (event: WorkerEvent) => void>();

  runInNewContext(workerSource, {
    self: {
      location: { origin },
      addEventListener: (name: string, handler: (event: WorkerEvent) => void) =>
        listeners.set(name, handler),
      clients: { claim },
    },
    caches: {
      open: vi.fn().mockResolvedValue({ addAll }),
      match,
      delete: remove,
      keys: vi
        .fn()
        .mockResolvedValue(['other-app', 'learnhub-static-old', cacheName]),
    },
    fetch: network,
    Request,
    Response,
    URL,
    STATIC_CACHE: cacheName,
    PRECACHE_URLS: ['/index.html', '/offline.html', asset],
  });

  function fetchEvent(path: string, init?: RequestInit, navigate = false) {
    const request = new Request(new URL(path, origin), init);
    if (navigate) Object.defineProperty(request, 'mode', { value: 'navigate' });
    const respondWith = vi.fn<(work: Promise<Response>) => void>();
    listeners.get('fetch')?.({ request, respondWith });
    return respondWith;
  }

  async function lifecycle(name: 'install' | 'activate') {
    const waitUntil = vi.fn<(work: Promise<unknown>) => void>();
    listeners.get(name)?.({ waitUntil });
    expect(waitUntil).toHaveBeenCalledOnce();
    await waitUntil.mock.calls[0]?.[0];
  }

  return { fetchEvent, lifecycle, addAll, claim, remove, network, match };
}

describe('production Service Worker boundaries', () => {
  it('installs only the emitted public URLs without credentials or redirects', async () => {
    const { lifecycle, addAll } = startWorker();
    await lifecycle('install');
    const requests = addAll.mock.calls[0]?.[0] ?? [];
    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      '/index.html',
      '/offline.html',
      asset,
    ]);
    expect(
      requests.map(({ credentials, cache, redirect }) => [
        credentials,
        cache,
        redirect,
      ]),
    ).toEqual(Array.from({ length: 3 }, () => ['omit', 'reload', 'error']));
  });

  it('deletes only previous LearnHub static caches when activated', async () => {
    const { lifecycle, remove, claim } = startWorker();
    await lifecycle('activate');
    expect(remove).toHaveBeenCalledExactlyOnceWith('learnhub-static-old');
    expect(claim).toHaveBeenCalledOnce();
  });

  it('keeps credentialed, dynamic, signed, cross-origin and mutation requests outside Cache Storage', () => {
    const { fetchEvent, match, network } = startWorker();
    const responses = [
      fetchEvent('/auth/callback?code=example', undefined, true),
      fetchEvent('/api/quiz-results'),
      fetchEvent('/rest/v1/rpc/quiz_attempts'),
      fetchEvent(
        '/storage/v1/object/sign/lesson-media/video.mp4?token=example',
      ),
      fetchEvent('https://supabase.invalid/functions/v1/grade-quiz'),
      fetchEvent('/functions/v1/profile-avatar', { method: 'POST' }),
      fetchEvent(
        '/storage/v1/object/sign/avatars/owner/avatar/example.jpg?token=example',
      ),
      fetchEvent('/quiz/attempt-1'),
      fetchEvent(asset + '?token=example'),
      fetchEvent(asset, { method: 'POST' }),
      fetchEvent(asset, { headers: { Authorization: 'Bearer example' } }),
      fetchEvent(asset, { headers: { Range: 'bytes=0-32' } }),
    ];
    for (const response of responses) expect(response).not.toHaveBeenCalled();
    expect(match).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
  });

  it('serves an allowlisted static asset and uses a public fallback only for failed navigations', async () => {
    const { fetchEvent, network, match } = startWorker();
    const staticResponse = new Response('static JavaScript');
    match.mockResolvedValueOnce(staticResponse);
    const staticRequest = fetchEvent(asset);
    expect(staticRequest).toHaveBeenCalledOnce();
    expect(await staticRequest.mock.calls[0]?.[0]).toBe(staticResponse);
    expect(network).not.toHaveBeenCalled();

    const onlineResponse = new Response(null, { status: 403 });
    network.mockResolvedValueOnce(onlineResponse);
    expect(
      await fetchEvent('/student/results', undefined, true).mock.calls[0]?.[0],
    ).toBe(onlineResponse);

    network.mockRejectedValueOnce(new TypeError('offline'));
    const offlineResponse = new Response('public offline shell');
    match.mockResolvedValueOnce(offlineResponse);
    expect(
      await fetchEvent('/student/results', undefined, true).mock.calls[0]?.[0],
    ).toBe(offlineResponse);
    expect(match).toHaveBeenLastCalledWith('/offline.html', { cacheName });
  });

  it('loads an allowlisted asset over the network when Cache Storage cannot be read', async () => {
    const { fetchEvent, match, network } = startWorker();
    match.mockRejectedValueOnce(new Error('Cache Storage unavailable'));
    const onlineAsset = new Response('static JavaScript');
    network.mockResolvedValueOnce(onlineAsset);

    const [response] = fetchEvent(asset).mock.calls[0] ?? [];
    await expect(response).resolves.toBe(onlineAsset);
    expect(network).toHaveBeenCalledOnce();
  });

  it('responds with a public 503 message when both navigation and Cache Storage fail', async () => {
    const { fetchEvent, match, network } = startWorker();
    network.mockRejectedValueOnce(new TypeError('offline'));
    match.mockRejectedValueOnce(new Error('Cache Storage unavailable'));

    const [response] =
      fetchEvent('/student/results', undefined, true).mock.calls[0] ?? [];
    await expect(response).resolves.toMatchObject({ status: 503 });
    expect(await (await response)?.text()).toBe('LearnHub đang ngoại tuyến.');
  });
});
