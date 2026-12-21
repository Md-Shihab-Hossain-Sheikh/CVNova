// =================================================
// CVNova — Zero-dependency Node static server
// Clean URLs: /pricing serves pricing.html (/pricing.html redirects to /pricing)
// Works on any Node host: PORT env variable is optional (default 3000).
// =================================================

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.map': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.otf': 'font/otf',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.md': 'text/plain; charset=utf-8'
};

function isFile(filePath) {
    try {
        return fs.statSync(filePath).isFile();
    } catch (e) {
        return false;
    }
}

function redirect(res, location) {
    res.writeHead(301, { Location: location });
    res.end();
}

function sendText(res, status, text, extraHeaders) {
    res.writeHead(status, Object.assign({
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': Buffer.byteLength(text)
    }, extraHeaders || {}));
    res.end(text);
}

// Security headers sent with every response (only work on a Node host;
// GitHub Pages ignores server.js and uses its own headers).
function setSecurityHeaders(res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
        "frame-src 'self' about: data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'self'"
    ].join('; '));
}

function sendFile(req, res, filePath, status) {
    let stat;
    try {
        stat = fs.statSync(filePath);
        if (!stat.isFile()) return notFound(req, res);
    } catch (e) {
        return notFound(req, res);
    }

    const ext = path.extname(filePath).toLowerCase();
    const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': ['.html', '.js', '.mjs', '.css', '.json'].includes(ext) ? 'no-cache' : 'public, max-age=3600'
    };

    // Do not cache 404 responses.
    if (status === 404) headers['Cache-Control'] = 'no-cache';

    res.writeHead(status || 200, headers);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).on('error', () => res.end()).pipe(res);
}

function notFound(req, res) {
    const page = path.join(ROOT, '404.html');
    if (isFile(page)) return sendFile(req, res, page, 404);
    return sendText(res, 404, '404 — Page not found');
}

const server = http.createServer((req, res) => {
    setSecurityHeaders(res);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendText(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    }

    let url;
    try {
        url = new URL(req.url, 'http://localhost');
    } catch (e) {
        return sendText(res, 400, 'Bad Request');
    }

    let pathname;
    try {
        pathname = decodeURIComponent(url.pathname);
    } catch (e) {
        return notFound(req, res);
    }

    // Block null bytes and hidden files/folders (.git, .env, .nojekyll, etc.)
    if (pathname.includes('\0')) return notFound(req, res);

    // ---- Clean URLs: never show .html in the address bar ----
    if (pathname === '/index.html' || pathname === '/index') {
        return redirect(res, '/' + url.search);
    }
    if (pathname.endsWith('/index.html')) {
        return redirect(res, pathname.slice(0, -'index.html'.length) + url.search);
    }
    if (pathname.endsWith('.html')) {
        return redirect(res, pathname.slice(0, -5) + url.search);
    }

    const rel = pathname.replace(/^\/+/, '');
    if (rel.split('/').some(seg => seg.startsWith('.'))) return notFound(req, res);

    // Home page
    if (pathname === '/' || pathname === '') {
        return sendFile(req, res, path.join(ROOT, 'index.html'));
    }

    // Resolve safely inside the project folder
    const base = path.resolve(ROOT, rel);
    if (base !== ROOT && !base.startsWith(ROOT + path.sep)) return notFound(req, res);

    // Folder request -> folder/index.html
    if (pathname.endsWith('/')) {
        const indexInFolder = path.join(base, 'index.html');
        if (isFile(indexInFolder)) return sendFile(req, res, indexInFolder);
        return notFound(req, res);
    }

    // 1) Exact file (CSS, JS, images, etc.)
    if (isFile(base)) return sendFile(req, res, base);

    // 2) Clean URL -> page.html  (e.g. /pricing -> pricing.html)
    if (!path.extname(base) && isFile(base + '.html')) {
        return sendFile(req, res, base + '.html');
    }

    // 3) Folder with index.html
    const folderIndex = path.join(base, 'index.html');
    if (isFile(folderIndex)) return sendFile(req, res, folderIndex);

    return notFound(req, res);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Set another port, e.g. PORT=4000 npm start`);
    } else {
        console.error(err);
    }
    process.exit(1);
});

server.listen(PORT, HOST, () => {
    console.log(`CVNova server running at http://localhost:${PORT}`);
});
