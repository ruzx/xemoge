// Офлайн-режим: при установке кэшируются все файлы приложения. Код и данные: сначала сеть (свежие, когда есть
// интернет), без сети — из кэша. После изменений увеличьте VERSION, чтобы установленные копии обновились.
const VERSION = 'himoge-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/games.js', 'js/exam.js', 'js/paper.js', 'js/help.js', 'js/core/hints.js', 'js/sfx.js', 'js/pages/ref.js', 'js/pages/min.js', 'js/pages/info.js', 'js/pages/teacher.js', 'js/core/dom.js', 'js/core/links.js', 'js/core/storage.js', 'js/core/srs.js', 'js/core/session.js', 'js/core/progress.js',
  'js/data/chem.js', 'js/data/bank.js', 'js/data/gen.js', 'js/data/topics.js', 'js/data/select.js', 'js/data/contexts.js', 'js/data/themes.js', 'js/data/names.js', 'js/data/ions.js', 'js/data/tables.js'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.allSettled(FILES.map(async u => { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok) await cache.put(u, r); }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r.ok && r.status === 200) cache.put(req, r.clone());
      return r;
    } catch {
      return (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' && await cache.match('index.html')) || new Response('Нет сети', { status: 503 });
    }
  })());
});
