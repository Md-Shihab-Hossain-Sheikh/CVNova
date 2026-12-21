// CVNova service worker — keeps the site installable on Android.
// Pages and scripts always try the network first, so updates show at once.
// The cache is only used when the phone is offline.
const CACHE = 'cvnova-v1';
const CORE = ['css/styles.css', 'css/sidebar.css', 'css/cv-archetypes.css', 'js/main.js', 'js/polish.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Network first; fall back to the cached copy when offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && /\.(css|js|png|svg|woff2?)$/.test(url.pathname)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('index')))
  );
});
