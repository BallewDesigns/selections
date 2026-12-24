/*
 * Ballew Studio app — offline start and updates. Built v1-59c6bccbc4.
 * Keeps the app's own files (the page, icons, manifest) so it opens instantly and without signal.
 * Project data and pictures come from the Google script and are never cached here (the page keeps
 * pictures itself). A new build is a new sw.js, which the page offers as "A new version is ready".
 */
const CACHE = 'bd-selections-v1-59c6bccbc4';
const SHELL = [
  './',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('bd-selections-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // the Google script, store pictures: straight through
  if (req.mode === 'navigate') {
    // Any link into the app (with ?t=…, a product from the button or the Share menu) opens the saved page.
    event.respondWith(caches.open(CACHE).then(cache => cache.match('./')).then(hit => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.open(CACHE).then(cache => cache.match(req, { ignoreSearch: true })).then(hit => hit || fetch(req)));
});
