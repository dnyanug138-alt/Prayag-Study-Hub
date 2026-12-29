const CACHE_NAME = 'prayag-demo-pwa-v1';
const APP_SHELL = ['/app.html', '/manifest.webmanifest', '/assets/prayag-app-icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Keep login, payment, admin and CBT pages network-only to avoid stale or unsafe cached states.
  if (/admin|payment|login|dashboard|cbt|result/i.test(url.pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok && url.pathname.endsWith('/app.html')) {
        const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put('/app.html', copy));
      }
      return response;
    }).catch(() => caches.match('/app.html')));
    return;
  }
  if (APP_SHELL.includes(url.pathname)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
