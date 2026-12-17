// Yes/No Calendar - service worker
// Strategy: network-first (so the app shows the latest version when online,
// matching the in-app update-check logic), but if the network is slow or
// hanging, fall back to the saved copy after a few seconds so the app still
// starts. Only good (200 OK) same-origin responses are saved, so an error
// page can never replace the saved app.

const CACHE_NAME = 'yesno-calendar-shell-v2';
const APP_SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(APP_SHELL.map((u) => cache.add(u).catch(() => {}))))
      .catch(() => { /* ignore - offline caching is best-effort */ })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // Only handle same-origin requests for the app shell itself. Everything
  // else (holiday API, jsonbin cloud sync, Google Fonts, etc.) goes straight
  // to the network so we never serve stale third-party data.
  if (url.origin !== self.location.origin) return;

  const fromCache = () =>
    caches.match(event.request).then((cached) => cached || caches.match('./index.html') || caches.match('./'));

  // the real network request; keeps running (and refreshes the saved copy)
  // even if we've already answered from the cache
  const networkPromise = fetch(event.request).then((response) => {
    if (response && response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
    }
    return response;
  });
  event.waitUntil(networkPromise.catch(() => {}));

  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => resolve(null), NETWORK_TIMEOUT_MS);
  }).then(() => fromCache()).then((cached) => cached || new Promise(() => {}));

  event.respondWith(
    Promise.race([
      networkPromise.then((response) => (response && response.ok ? response : fromCache().then((c) => c || response))),
      timeoutPromise
    ]).catch(() => fromCache())
  );
});

// ---- scheduled nudges (sent by the GitHub Actions "notify" workflow) ----
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data ? event.data.text() : '' }; }
  const title = d.title || 'Yes/No Calendar';
  event.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    tag: d.tag || 'yesno-nudge',
    renotify: true,
    icon: './icon-192.png',
    badge: './icon-192.png',
    data: { url: './' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
