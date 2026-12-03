const CACHE_NAME = 'heuristics-kreslo-sim-v60';
// Отдельный вечный кэш для 13 МБ нейросети трекинга лица — НЕ удаляется при обновлении версий игры!
const MEDIAPIPE_PERM_CACHE = 'heuristics-kreslo-mediapipe-perm-v1';

const PRECACHE = [
  './',
  './index.html',
  './telegram-web-app.js',
  './manifest.webmanifest',
  './assets/fonts/fonts.css',
  './icon-180.png',
  './icon-192.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== MEDIAPIPE_PERM_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;

  const isMediaPipeAsset =
    url.includes('/assets/mediapipe/') ||
    url.includes('cdn.jsdelivr.net/npm/@mediapipe/tasks-vision') ||
    url.includes('storage.googleapis.com/mediapipe-models/face_landmarker');

  if (isMediaPipeAsset) {
    event.respondWith(
      caches.open(MEDIAPIPE_PERM_CACHE).then((mpCache) =>
        mpCache.match(event.request).then(
          (cached) =>
            cached ||
            fetch(event.request).then((res) => {
              if (res && res.status === 200) {
                mpCache.put(event.request, res.clone());
              }
              return res;
            })
        )
      )
    );
    return;
  }

  if (!url.startsWith(self.location.origin) || url.includes('/api/')) return;

  const isHeavyStaticAsset =
    /\/assets\/[^/]+\.(js|css)$/.test(url) ||
    url.includes('/assets/fonts/') ||
    url.includes('/assets/portraits/') ||
    url.includes('/assets/plates/') ||
    url.includes('/assets/broll/') ||
    url.includes('/assets/clips/') ||
    url.includes('/assets/voice/');

  if (isHeavyStaticAsset) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        })
      )
  );
});
