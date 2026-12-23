// CVNova service worker — fast repeat visits on slow Android phones.
// HTML is always fresh from the network when online.
// CSS, JS and icons are served from cache and refreshed in the background.
const CACHE = 'cvnova-v8';
const CORE = [
    './',
    'manifest.json',
    'css/styles.css',
    'css/performance.css',
    'css/sidebar.css',
    'css/access.css',
    'js/main.js',
    'js/polish.js',
    'js/lang.js'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE).then((cache) =>
            Promise.all(CORE.map((url) => cache.add(url).catch(() => {})))
        ).then(() => self.skipWaiting())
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
    // Let Google Fonts, Supabase and other sites load directly.
    if (url.origin !== self.location.origin) return;

    // Pages: network first, then the cached copy when offline.
    if (req.mode === 'navigate') {
        e.respondWith(
            fetch(req)
                .then(async (res) => {
                    if (res && res.ok) {
                        // Add the English / বাংলা switch to every page. It lives
                        // in one file, so new pages get it without edits.
                        const type = res.headers.get('content-type') || '';
                        if (type.includes('text/html')) {
                            let html = await res.clone().text();
                            if (!html.includes('js/lang.js')) {
                                html = html.replace('</body>', '<script src="js/lang.js" defer></script></body>');
                            }
                            // Skip drawing off-screen blocks: lighter pages on phones.
                            if (!html.includes('css/page-fast.css')) {
                                html = html.replace('</head>', '<link rel="stylesheet" href="css/page-fast.css"></head>');
                            }
                            // Faster page changes: open the next page early and show a progress bar.
                            if (!html.includes('js/nav-fast.js')) {
                                html = html.replace('</body>', '<script src="js/nav-fast.js" defer></script></body>');
                            }
                            // The builder gets a cleaner sidebar and the help panel.
                            if (/\/builder(\.html)?$/.test(url.pathname) && !html.includes('builder-guide.js')) {
                                html = html.replace('</body>', '<link rel="stylesheet" href="css/builder-guide.css"><script src="js/builder-guide.js" defer></script></body>');
                            }
                            // The body got longer, so drop length/encoding headers.
                            const headers = new Headers(res.headers);
                            ['content-length', 'content-encoding', 'transfer-encoding'].forEach((h) => headers.delete(h));
                            const out = new Response(html, {
                                status: res.status,
                                statusText: res.statusText,
                                headers: headers
                            });
                            const copy = out.clone();
                            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
                            return out;
                        }
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
                    }
                    return res;
                })
                .catch(async () => (await caches.match(req)) || (await caches.match('./')) || Response.error())
        );
        return;
    }

    // JavaScript: network first so code fixes load at once, cached copy offline.
    if (url.pathname.endsWith('.js')) {
        e.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
                    }
                    return res;
                })
                .catch(async () => (await caches.match(req)) || Response.error())
        );
        return;
    }

    // Static files: cached copy first (fast), refresh in the background.
    e.respondWith(
        caches.match(req).then((cached) => {
            const fresh = fetch(req)
                .then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
                    }
                    return res;
                })
                .catch(() => cached || Response.error());
            return cached || fresh;
        })
    );
});
