// Network first so a new version shows up right away; the cache only covers dead zones.
const C = 'car-games-v7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'banana-180.png', 'banana-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
    return r;
  });
  // Weak signal: after 3 s, use the saved copy if there is one.
  const slow = new Promise(res => setTimeout(res, 3000)).then(cached).then(hit => hit || net);
  e.respondWith(Promise.race([net, slow]).catch(() => cached()));
});
