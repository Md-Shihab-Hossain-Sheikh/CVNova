// CVNova service worker — fast repeat visits on slow Android phones.
// A page the visitor already opened is shown at once from the cache, then
// refreshed in the background. That removes the "old page stays on screen"
// wait that a network-first page load leaves on a slow phone.
// CSS, JS and icons are served from cache and refreshed in the background.
// Bump CACHE when you deploy, so every phone drops the old pages.
const CACHE = 'cvnova-v38';
// Change this when css/phone.css changes: the new file then loads at once,
// even when the CDN still holds the old copy under the plain URL.
const PHONE_CSS = 'css/phone.css?v=38';
// Same reason for the injected scripts: a versioned URL skips the CDN cache.
const ASSET_V = '?v=38';
const CORE = [
    './',
    'manifest.json',
    'css/styles.css',
    'css/performance.css',
    'css/phone.css',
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

// Add the site-wide scripts and styles to a page, then return the new response.
async function addSiteFiles(res, url) {
    const type = res.headers.get('content-type') || '';
    if (!type.includes('text/html')) return res;

    let html = await res.clone().text();
    // The English / বাংলা switch on every page.
    if (!html.includes('js/lang.js')) {
        html = html.replace('</body>', '<script src="js/lang.js" defer></script></body>');
    }
    // Skip drawing off-screen blocks: lighter pages on phones.
    if (!html.includes('css/page-fast.css')) {
        html = html.replace('</head>', '<link rel="stylesheet" href="css/page-fast.css"></head>');
    }
    // Phone app shell: the page fits every phone size.
    if (!html.includes('css/phone.css')) {
        html = html.replace('</head>', '<link rel="stylesheet" href="' + PHONE_CSS + '"></head>');
    }
    // Phone view of the builders: no note cards, bigger colour and style tools.
    if (!html.includes('css/phone-tools.css')) {
        html = html.replace('</head>', '<link rel="stylesheet" href="css/phone-tools.css' + ASSET_V + '"></head>');
    }
    // App-style shortcut tiles on the landing page (phones only).
    if (!html.includes('js/app-home.js')) {
        html = html.replace('</body>', '<script src="js/app-home.js' + ASSET_V + '" defer></script></body>');
    }
    // One page part at a time on the marketing pages.
    if (!html.includes('js/marketing-tabs.js')) {
        html = html.replace('</body>', '<script src="js/marketing-tabs.js' + ASSET_V + '" defer></script></body>');
    }
    // The small AI help box (and its "Write with AI" button) on every page.
    if (!html.includes('js/ai-chat.js')) {
        html = html.replace('</body>', '<script type="module" src="js/ai-chat.js"></script></body>');
    }
    // History: record which CV template or letter was opened, and the edits.
    if (!html.includes('js/activity.js')) {
        html = html.replace('</body>', '<script type="module" src="js/activity.js' + ASSET_V + '"></script></body>');
    }
    // The letter preview always fits its column on phones.
    if (!html.includes('js/letter-fit.js')) {
        html = html.replace('</body>', '<script src="js/letter-fit.js' + ASSET_V + '" defer></script></body>');
    }
    // The builder gets a cleaner sidebar and the help panel.
    if (/\/builder(\.html)?$/.test(url.pathname) && !html.includes('builder-guide.js')) {
        html = html.replace('</body>', '<link rel="stylesheet" href="css/builder-guide.css"><script src="js/builder-guide.js" defer></script></body>');
    }
    // Short guided tour on both editors (a cached page may not have it yet).
    if (/(\/builder|\/letter-builder)(\.html)?$/.test(url.pathname) && !html.includes('builder-tour.js')) {
        html = html.replace('</body>', '<script src="js/builder-tour.js' + ASSET_V + '" defer></script></body>');
    }
    // First CV guide: one offer for new visitors, full guide in the builder.
    if (!html.includes('js/first-cv.js')) {
        html = html.replace('</body>', '<script src="js/first-cv.js' + ASSET_V + '" defer></script></body>');
    }
    // The body got longer, so drop length/encoding headers.
    const headers = new Headers(res.headers);
    ['content-length', 'content-encoding', 'transfer-encoding'].forEach((h) => headers.delete(h));
    return new Response(html, {
        status: res.status,
        statusText: res.statusText,
        headers: headers
    });
}

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    // Let Google Fonts, Supabase and other sites load directly.
    if (url.origin !== self.location.origin) return;

    // Pages: show the saved copy at once, then refresh it in the background.
    if (req.mode === 'navigate') {
        // Sign-in links carry a code or token. They must always hit the network.
        const authReturn = /[?&#](code|access_token|refresh_token|error|error_description)=/.test(url.href);

        e.respondWith((async () => {
            const cache = await caches.open(CACHE);

            const fromNetwork = fetch(req)
                .then(async (res) => {
                    if (!res || !res.ok) return res;
                    const out = await addSiteFiles(res, url);
                    cache.put(req, out.clone()).catch(() => {});
                    return out;
                })
                .catch(() => null);

            if (authReturn) {
                const res = await fromNetwork;
                if (res) return res;
                return (await cache.match(req)) || (await cache.match('./')) || Response.error();
            }

            const saved = await cache.match(req);
            if (saved) return saved; // opens at once; fromNetwork updates the cache

            const res = await fromNetwork;
            if (res) return res;
            return (await cache.match('./')) || Response.error();
        })());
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

    // Other files: cached copy first (fast), refresh in the background.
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
