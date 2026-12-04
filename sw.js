/* Baekgu's Seoul Walks — offline shell + map tile cache */
const VERSION = 'bsw-v0.1.3';
const SHELL = [
  './', './index.html', './css/app.css', './js/app.js', './js/scenes.js', './data/courses.js', './data/photo-credits.js',
  './img/baekgu-avatar.png', './img/baekgu-hero.png', './img/baekgu-walk.png', './img/icon-192.png', './img/icon-512.png',
  './img/apple-touch-icon.png', './manifest.webmanifest',
  './img/courses/bukchon.jpg', './img/courses/cheonggye.jpg', './img/courses/namsan.jpg', './img/courses/seongsu.jpg',
  './img/courses/seochon.jpg', './img/courses/naksan.jpg', './img/courses/hongdae.jpg', './img/courses/banpo.jpg',
  './img/courses/ikseon.jpg', './img/courses/gyeongbok.jpg', './img/courses/euljiro.jpg', './img/courses/haebangchon.jpg',
  './img/courses/mangwon.jpg', './img/courses/jeongdong.jpg'
];
const TILE_HOSTS = ['tiles.openfreemap.org'];
const CDN_HOSTS = ['cdn.jsdelivr.net'];
const TILE_CACHE = VERSION + '-tiles';
const CDN_CACHE = VERSION + '-cdn';
const TILE_MAX = 400;

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).catch(() => {})));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function trim(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map(k => cache.delete(k)));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  // App shell navigation: network first, cached shell offline
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try { return await fetch(req); }
      catch (err) { return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error(); }
    })());
    return;
  }

  // Map tiles: cache first, then network, keep the most recent ones
  if (TILE_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const cache = await caches.open(TILE_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) {
          cache.put(req, res.clone());
          trim(cache, TILE_MAX);
        }
        return res;
      } catch (err) { return hit || Response.error(); }
    })());
    return;
  }

  // MapLibre CDN: cache first
  if (CDN_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const cache = await caches.open(CDN_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  if (!sameOrigin) return;

  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) { return hit || Response.error(); }
  })());
});
