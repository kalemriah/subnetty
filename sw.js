/* Offline support. Bump VERSION whenever you deploy changes so players get the new files. */
const VERSION = 'subnetty-1.0.2-topo-art';
const SHELL = [
  '/', '/index.html', '/manifest.webmanifest',
  '/css/themes.css', '/css/base.css', '/css/desktop.css',
  '/js/config.js', '/js/core.js', '/js/puzzles.js',
  '/js/modes/fullstack.js', '/js/modes/boundaries.js', '/js/modes/fit.js', '/js/modes/wire.js', '/js/modes/topology.js', '/js/modes/ports.js',
  '/js/ui.js', '/js/main.js',
  '/icons/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Network first (so updates show up straight away), falling back to the cache when offline. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && new URL(req.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then((r) => r || caches.match('/index.html')))
  );
});
