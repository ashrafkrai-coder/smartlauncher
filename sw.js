/* Smart Launcher offline app shell. Only launcher assets are cached. Links
   to separate PWA apps are never intercepted or cached. */
const VERSION = 'v1.4.0';
const PREFIX = 'smart-launcher-' + self.registration.scope.replace(/[^a-z0-9]/gi,'_') + '-';
const CACHE = PREFIX + VERSION;
const ROOT = new URL('./', self.registration.scope);
const ASSETS = [
  './', './index.html', './app.js', './icons.js', './install.js', './dock-touch.js', './defaults.js',
  './manifest.webmanifest', './icons/favicon.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/apps/mytugas.png','./icons/apps/mydisiplin.png','./icons/apps/aduan-buli.png',
  './icons/apps/hadir-lewat.png','./icons/apps/rekod-hp.png'
].map(p => new URL(p, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(url => new Request(url,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const clean = new URL(url.href); clean.search = ''; clean.hash = '';
  const key = clean.href;
  if (request.mode === 'navigate' && (key === ROOT.href || key === new URL('index.html', ROOT).href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok && response.type === 'basic') await cache.put(new URL('index.html', ROOT).href, response.clone());
        return response;
      } catch {
        return await cache.match(new URL('index.html', ROOT).href) || await cache.match(ROOT.href) ||
          new Response('Smart Launcher belum disediakan untuk penggunaan luar talian.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
  } else if (ASSETS.includes(key)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const stored = await cache.match(key);
      if (stored) return stored;
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(key, response.clone());
      return response;
    })());
  }
});
