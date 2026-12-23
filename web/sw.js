// Service worker : met en cache uniquement les fichiers statiques. Jamais les données.
const CACHE = 'solving-static-v1';
const FILES = ['./', 'index.html', 'css/tokens.css', 'css/base.css', 'css/components.css',
  'js/app.js', 'js/config.js', 'js/core/router.js', 'js/core/i18n.js', 'js/core/theme.js',
  'js/services/supabase.js', 'js/views/splash.js', 'js/views/mode.js', 'js/views/status.js',
  'i18n/fr.json', 'assets/logo.png', 'assets/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase : jamais en cache
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
