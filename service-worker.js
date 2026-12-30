
const CACHE_NAME = 'prayag-demo-pwa-v2';

const APP_SHELL = [
  '/app.html',
  '/manifest.webmanifest',
  '/assets/prayag-app-icon-192.png',
  '/assets/prayag-app-icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) return;

  // Admin, payment, login and exam pages always use network.
  if (/admin|payment|login|dashboard|cbt|result/i.test(url.pathname)) {
    return;
  }

  // Normal website navigation always uses the network.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          'Internet connection unavailable. Please try again.',
          {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          }
        );
      })
    );
    return;
  }

  // Cache only App shell resources.
  if (APP_SHELL.includes(url.pathname)) {
    event.respondWith(
      caches.match(request).then(cached => {
        return cached || fetch(request);
      })
    );
  }
});
