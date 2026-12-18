// Service worker: يجعل التطبيق يعمل بدون إنترنت
const CACHE = 'work-log-v1';
const FILES = ['./','./index.html','./manifest.webmanifest','./icon.svg'];
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES);
    try { await c.add(new Request(CDN, { mode: 'cors' })); } catch (err) {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (req.mode === 'navigate') {
      try { const r = await fetch(req); c.put('./index.html', r.clone()); return r; }
      catch { return (await c.match('./index.html')) || hit; }
    }
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok && (req.url.startsWith(self.location.origin) || req.url === CDN)) c.put(req, r.clone());
      return r;
    } catch { return hit || Response.error(); }
  })());
});
