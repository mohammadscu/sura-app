// «تطبيق سورا» — keeps the small app page itself for a quick start, and opens the app from a notification.
// The system's own pages and data are never stored here (they always come from Google).
var C = 'sura-app-v5';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png?v=2', './icon-512.png?v=2', './apple-touch-icon.png?v=2'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || e.request.method !== 'GET') return;
  if (/\/sura-app\/(c|factory)(\/|$)/.test(u.pathname)) return;   // 25-12-2026: the companies' page (and the factory's text pages) are never mixed with this app's copy
  if (/version\.json$/.test(u.pathname)) return;   // always asked from the site itself
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(), key = e.request.mode === 'navigate' ? './index.html' : e.request;   // one copy of the page, whatever the ?…
    if (r.ok) caches.open(C).then(function (c) { c.put(key, copy); });
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('./index.html'); });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
