// 777Player service worker
// 只處理本站的檔案：先抓網路上的最新版，失敗（離線）才用快取，所以更新程式後不會卡在舊版。
// 網路很慢時（3 秒沒回應）先用快取開起來，網路的版本之後到了會存進快取，下次開就是新版。
// API、音樂、圖片等外部請求完全不經過這裡。
const CACHE = '777player-v1';
const SHELL = ['./', 'index.html', 'style.css', 'native.js', 'app.js', 'sync.js', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const net = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const quick = await Promise.race([
      net.catch(() => null),
      new Promise(r => setTimeout(() => r(null), 3000)),
    ]);
    if (quick) return quick;
    const cached = await caches.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await net;
    } catch {
      return (await caches.match('index.html')) || Response.error();
    }
  })());
});
