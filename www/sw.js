const CACHE = 'sawt-as-safa-v6';
const ASSETS = [
  './', './index.html', './css/app.css', './css/fonts.css',
  './js/audio.js', './js/app.js', './js/media.js', './js/vendor/tonal.min.js', './manifest.webmanifest',
  './fonts/tajawal-400.woff2', './fonts/tajawal-500.woff2',
  './fonts/tajawal-700.woff2', './fonts/tajawal-800.woff2',
  './audio/rain.ogg', './audio/stream.ogg', './audio/storm.ogg',
  './icons/icon-192.png', './icons/icon-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
