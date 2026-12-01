/* global self, caches, fetch, URL, Request, Response, STATIC_CACHE, PRECACHE_URLS */

const staticPaths = new Set(PRECACHE_URLS);
const networkOnlyPath =
  /^\/(?:api|auth|rest|storage|functions|graphql|realtime)(?:\/|$)/i;

async function readStaticCache(request) {
  try {
    return await caches.match(request, { cacheName: STATIC_CACHE });
  } catch {
    return undefined;
  }
}

self.addEventListener('install', (event) => {
  const requests = PRECACHE_URLS.map(
    (path) =>
      new Request(new URL(path, self.location.origin), {
        credentials: 'omit',
        cache: 'reload',
        redirect: 'error',
      }),
  );
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(requests)),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (names) => {
      await Promise.all(
        names
          .filter(
            (name) =>
              name.startsWith('learnhub-static-') && name !== STATIC_CACHE,
          )
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    }),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    request.headers.has('Authorization') ||
    request.headers.has('Range') ||
    networkOnlyPath.test(url.pathname)
  )
    return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(
        async () =>
          (await readStaticCache('/offline.html')) ??
          new Response('LearnHub đang ngoại tuyến.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          }),
      ),
    );
    return;
  }

  if (!url.search && staticPaths.has(url.pathname)) {
    event.respondWith(
      readStaticCache(request).then((cached) => cached ?? fetch(request)),
    );
  }
});
