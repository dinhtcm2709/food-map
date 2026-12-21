// Service worker: cache vỏ ứng dụng để mở được khi không có mạng.
// Mỗi lần phát hành: tăng CACHE_VERSION (cùng APP_VERSION trong js/version.js).

const CACHE_VERSION = 'foodmap-v0.4.0';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/db.js',
  './js/photo.js',
  './js/geo.js',
  './js/utils.js',
  './js/icons.js',
  './js/camera.js',
  './js/route.js',
  './js/theme.js',
  './js/backup.js',
  './js/version.js',
  './js/views/list.js',
  './js/views/detail.js',
  './js/views/form.js',
  './js/views/map.js',
  './js/views/settings.js',
  './js/views/route.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/apple-touch-icon.png',
];
const CDN = 'https://unpkg.com/';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // File của app: ưu tiên mạng (luôn có bản mới), mất mạng thì dùng cache
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))),
    );
    return;
  }

  // Thư viện Leaflet trên CDN: cache trước (phiên bản cố định, không đổi)
  if (req.url.startsWith(CDN)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, copy));
        return res;
      })),
    );
  }
  // Ô bản đồ, tra địa chỉ: đi thẳng mạng, không cache
});
