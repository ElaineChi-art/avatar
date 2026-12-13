// 離線外殼：第一次開啟後，程式、角色、臉部模型都存在手機裡，沒網路也能用
const V = 'avatar-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const isApp = /\.(html|js|css|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/');
  if (isApp) {   // 程式：先上網拿最新版，沒網路才用快取
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // 角色、模型等大檔：先用快取，沒有才下載並存起來
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); } return res; })));
});
