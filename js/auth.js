import { supabase } from './supabaseClient.js';

// ---- Return-to-page helpers ----
// A visitor who opens a protected page signs in, then lands on the page they
// asked for. Only same-site page names are allowed, so a crafted link cannot
// send the visitor to another site or back to the sign-in pages.
const NEXT_KEY = 'cvnova-next-page';
const AUTH_PAGE_RE = /^(login|register|admin-login|forgot-password|reset-password)$/;

// Page name of the current address, without the site folder (works on / and /CVNova/).
export function currentPath() {
    try {
        const url = new URL(window.location.href);
        let path = url.pathname;
        const root = new URL('.', window.location.href).pathname;
        if (root !== '/' && path.startsWith(root)) path = path.slice(root.length);
        path = path.replace(/^\/+/, '');
        const params = new URLSearchParams(url.search);
        ['next', 'code', 'access_token', 'refresh_token', 'error', 'error_description', 'state', 'sb'].forEach(k => params.delete(k));
        const q = params.toString();
        return q ? path + '?' + q : path;
    } catch (e) { return ''; }
}

// True for a plain same-site page name; empty string for anything else.
export function safeNext(raw) {
    let v = String(raw || '').trim();
    if (!v) return '';
    try { v = decodeURIComponent(v); } catch (e) {}
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return '';          // javascript:, https:, mailto:
    if (v.startsWith('//')) return '';                       // protocol-relative
    if (!v || v.includes('..')) return '';                   // parent folders
    v = v.replace(/^[./\\]+/, '');
    if (!v) return '';
    const page = v.split(/[?#]/)[0].replace(/\.html?$/i, '');
    if (!page || AUTH_PAGE_RE.test(page)) return '';
    return v;
}

// Save the page the visitor wanted, so an OAuth round trip can find it later.
export function rememberNext(path) {
    const safe = safeNext(path);
    if (!safe) return '';
    try { localStorage.setItem(NEXT_KEY, safe); } catch (e) {}
    return safe;
}

// The page to open after a sign-in: ?next= first, then the saved page, then the dashboard.
export function nextPage() {
    let saved = '';
    try {
        saved = localStorage.getItem(NEXT_KEY) || '';
        localStorage.removeItem(NEXT_KEY);
    } catch (e) {}
    let fromUrl = '';
    try { fromUrl = safeNext(new URLSearchParams(window.location.search).get('next') || ''); } catch (e) {}
    return fromUrl || safeNext(saved) || 'dashboard';
}

// Login link for the current page.
export function loginUrl() {
    const path = safeNext(currentPath());
    return path ? 'login?next=' + encodeURIComponent(path) : 'login';
}

// ৪. লগইন
export async function signInUser(email, password) {
    return await supabase.auth.signInWithPassword({ email, password });
}

// ১ক. Google / Facebook দিয়ে সরাসরি লগইন
export async function signInWithProvider(provider) {
    // Keep the wanted page across the provider round trip.
    try { rememberNext(new URLSearchParams(window.location.search).get('next') || ''); } catch (e) {}
    const redirectTo = new URL('dashboard', window.location.href).href;
    return await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo }
    });
}
