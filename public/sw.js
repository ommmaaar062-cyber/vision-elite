// VISION ELITE service worker v3.3.0 — دخول مباشر بلا شاشة بداية — bulletproof entry.
// Rules: index.html is NEVER precached and navigations are network-first
// with no-store, so index + hashed chunks always come from the same
// deploy. Old caches (v8/v9/v10…) are purged on activate; the page
// reloads once on controllerchange (see index.html). A hashed-chunk 404
// purges all caches so the page watchdog can recover instead of sitting
// on a blank blue screen.
const CACHE = 'vision-elite-v25';
const CORE = ['./manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || new URL('./', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (cs) => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) { try { if ('navigate' in c) await c.navigate(target); } catch (err) {} return c.focus(); } }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  }));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); } return res; })
        .catch(() => caches.match('./index.html').then((hit) => hit || fetch(e.request)))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then(async (res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; }
    if (res.status === 404 && url.pathname.includes('/assets/')) {
      // Stale index referencing a deleted chunk: purge everything so the
      // next load (page watchdog / error boundary) fetches a matched set.
      const ks = await caches.keys();
      await Promise.all(ks.map((k) => caches.delete(k)));
    }
    return res;
  })));
});
