const STATIC = 'compass-static-v2';
const ASSETS = [
  './', './index.html', './css/styles.css',
  './js/i18n.js', './js/themes.js',
  './js/ui.js', './js/import.js', './js/sync.js', './js/script.js',
  './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-512-maskable.png',
  './apple-touch-icon.png', './og-image.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(STATIC).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks =>
      Promise.all(ks.filter(k => k !== STATIC).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Only handle same-origin
  if (url.origin !== location.origin) return;

  // navigations: network-first
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(STATIC).then(c => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Only cache files explicitly listed in ASSETS
  const requestPath = url.pathname.split('/').pop(); // 'script.js', 'styles.css', etc.
  const isKnownAsset = ASSETS.some(a => a.endsWith(requestPath));
  if (!isKnownAsset) return; // ← unknown → bypass

  // static assets: cache-first
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(STATIC).then(c => c.put(e.request, copy));
      }
      return res;
    }))
  );
});