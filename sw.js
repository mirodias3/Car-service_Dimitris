'use strict';
const CACHE = 'car-service-v19';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'manual-search.js',
  'vendor/pdfjs/pdf.min.js',
  'vendor/pdfjs/pdf.worker.min.js',
  'icon-192.png',
  'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Network-first για κώδικα/σελίδα ώστε οι ενημερώσεις να φτάνουν πάντα· cache μόνο για offline */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  /* Τα PDF είναι τεράστια και φορτώνονται τμηματικά (Range): δεν περνούν από το cache της εφαρμογής */
  const u = new URL(e.request.url);
  if (/\.pdf$/i.test(u.pathname) || e.request.headers.has('range')) return;
  e.respondWith(
    fetch(e.request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return resp;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then((cached) => cached || caches.match('index.html'))
    )
  );
});
