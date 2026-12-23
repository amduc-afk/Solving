// Cache des fichiers statiques seulement : les données ne sont jamais mises en cache.
const CACHE = 'solving-v2';
const FILES = ['./', 'index.html', 'styles.css', 'main.js', 'ui.js', 'api.js', 'auth.js', 'config.js', 'fr.json', 'logo.png', 'icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
