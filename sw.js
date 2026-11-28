/* PropAudit service worker — offline app shell (v2). Bump VERSION on every release. */
const VERSION = 'propaudit-202611280727';
const ASSETS = ["./","index.html","manifest.webmanifest","pdf-lib.min.js","logo.png","favicon.png","apple-touch-icon.png","icon-192.png","icon-512.png"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* Same-origin GETs: network first (fresh code when online), cache fallback (works offline).
   Cross-origin requests (Firebase, Google APIs) are never cached here. */
self.addEventListener('fetch', function (e) {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); }); }));
});
