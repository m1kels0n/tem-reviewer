/* Saves the whole app on the phone so it opens without internet.
   The version below is updated by tools/build-offline.ps1. */
const VERSION = 'd2625b6332';
const CACHE = 'tem-reviewer-' + VERSION;
const FILES = [
  './', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest',
  'content/citations.js', 'content/tem601.js', 'content/tem602.js', 'content/tem603.js', 'content/tem604.js',
  'content/tem605.js', 'content/tem606.js', 'content/tem607.js', 'content/tem609.js',
  'content/questions.js', 'content/research.js', 'content/plan.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('tem-reviewer-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).catch(function () {
        if (e.request.mode === 'navigate') return c.match('index.html');
        return Response.error();
      });
    });
  }));
});
