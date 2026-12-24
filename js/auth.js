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

// ১. লগইন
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

// ১খ. লগইন রেকর্ড সেভ করা (ইমেইল / Facebook আইডি / Google / পাসওয়ার্ড কখনো নয়)
// আসল ডেটা Supabase-এর auth.users থেকে সার্ভারেই নেওয়া হয়।
export async function recordLogin() {
    try {
        const { data, error } = await supabase.rpc('record_login');
        if (error) return { ok: false, error: error.message || 'rpc_failed' };
        return data && typeof data === 'object' ? data : { ok: true };
    } catch (e) {
        return { ok: false, error: (e && e.message) || 'network' };
    }
}

// ২. রেজিস্ট্রেশন
export async function signUpUser(email, password, fullName) {
    return await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
    });
}

// ৩. পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো
export async function resetPassword(email) {
    // বর্তমান পেজের পাশে reset-password পেজের ঠিকানা (root ও /CVNova/ দুই ক্ষেত্রেই কাজ করে)
    const redirectTo = new URL('reset-password', window.location.href).href;
    return await supabase.auth.resetPasswordForEmail(email, { redirectTo });
}

// ৪. নতুন পাসওয়ার্ড সেট করা
export async function updatePassword(newPassword) {
    return await supabase.auth.updateUser({ password: newPassword });
}

// শুধু Supabase-এর লগইন সেশন মুছবে — রিজিউম ড্রাফট, সেভ করা রিজিউম আর থিম থাকবে
function clearAuthSessionStorage() {
    const isAuthKey = (k) => !!k && k.startsWith('sb-') && k.includes('-auth-token');
    [localStorage, sessionStorage].forEach((store) => {
        try {
            const keys = [];
            for (let i = 0; i < store.length; i++) {
                const k = store.key(i);
                if (isAuthKey(k)) keys.push(k);
            }
            keys.forEach(k => store.removeItem(k));
        } catch (e) {}
    });
}

// ৫. লগআউট (লগইন সেশন মুছে সরাসরি হোম পেজে চলে যাবে)
export async function signOutUser() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) console.error("Supabase logout error:", error);
    } catch (err) {
        console.error("Network error during logout:", err);
    } finally {
        // অফলাইন থাকলেও শুধু লগইন সেশন মুছে যাবে; বাকি সাইটের ডেটা অটুট থাকবে
        clearAuthSessionStorage();
        window.location.href = './'; 
    }
}

// ৬-ক. Google/Facebook থেকে ফিরে আসার লিংকে থাকা প্যারামিটার
const CALLBACK_PARAM_RE = /^(code|error|error_description|error_code|access_token|refresh_token|expires_in|expires_at|token_type|type|provider_token|provider_refresh_token|state|sb|flow_id)$/;

function isCallbackKey(k) { return CALLBACK_PARAM_RE.test(k || ''); }

function readCallbackParams() {
    const q = new URLSearchParams(window.location.search);
    const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const get = (k) => q.get(k) || h.get(k) || '';
    return {
        code: get('code'),
        accessToken: get('access_token'),
        refreshToken: get('refresh_token'),
        error: get('error_description') || get('error') || ''
    };
}

// লিংকে লগইন-কলের প্যারামিটার আছে কি না
export function hasAuthCallbackParams() {
    try {
        const q = new URLSearchParams(window.location.search);
        const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
        for (const k of q.keys()) if (isCallbackKey(k)) return true;
        for (const k of h.keys()) if (isCallbackKey(k)) return true;
    } catch (e) {}
    return false;
}

// সেশন পাওয়ার পর ঠিকানা থেকে code/token প্যারামিটার মুছে ফেলা
export function clearAuthCallbackUrl() {
    try {
        const url = new URL(window.location.href);
        [...url.searchParams.keys()].forEach(k => { if (isCallbackKey(k)) url.searchParams.delete(k); });
        const hp = new URLSearchParams((url.hash || '').replace(/^#/, ''));
        if ([...hp.keys()].some(isCallbackKey)) url.hash = '';
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    } catch (e) {}
}

let authCallbackPromise = null;

// Google/Facebook থেকে ফিরে আসা লিংক প্রসেস করা (যে পেজেই ল্যান্ড করুক)।
// Recovers the session from ?code=, #access_token=... or a PKCE link.
export function finishAuthCallback() {
    if (!authCallbackPromise) {
        authCallbackPromise = runFinishAuthCallback().finally(() => { authCallbackPromise = null; });
    }
    return authCallbackPromise;
}

async function runFinishAuthCallback() {
    if (!hasAuthCallbackParams()) return { session: null, error: '', fromCallback: false };
    const cb = readCallbackParams();

    if (cb.error) {
        try { sessionStorage.setItem('cvnova-oauth-error', cb.error); } catch (e) {}
        clearAuthCallbackUrl();
        return { session: null, error: cb.error, fromCallback: true };
    }

    let session = null;
    let error = '';

    // ১) supabase-js নিজেই PKCE ?code= বা #access_token= লিংক ধরতে পারে
    try {
        const res = await supabase.auth.getSession();
        session = res && res.data && res.data.session;
    } catch (e) {}

    // ২) ?code= থেকে সরাসরি সেশন বানানো
    if (!session && cb.code) {
        try {
            const { data, error: exErr } = await supabase.auth.exchangeCodeForSession(cb.code);
            if (exErr) error = exErr.message || 'code_exchange_failed';
            else session = data && data.session;
        } catch (e) { error = (e && e.message) || 'code_exchange_failed'; }
    }

    // ৩) #access_token= / #refresh_token= থেকে সরাসরি সেশন বানানো
    if (!session && cb.accessToken && cb.refreshToken) {
        try {
            const { data, error: sErr } = await supabase.auth.setSession({
                access_token: cb.accessToken,
                refresh_token: cb.refreshToken
            });
            if (sErr) error = error || sErr.message || 'session_failed';
            else session = data && data.session;
        } catch (e) { error = error || (e && e.message) || 'session_failed'; }
    }

    if (session) clearAuthCallbackUrl();
    else if (error) {
        try { sessionStorage.setItem('cvnova-oauth-error', error); } catch (e) {}
    }
    return { session, error, fromCallback: true };
}

// ৬. সেশন চেক (যেসব পেজে লগইন বাধ্যতামূলক)
export async function checkSession() {
    // Google/Facebook থেকে ফিরে আসা লিংক হলে আগে সেটা থেকে সেশন নিন
    if (hasAuthCallbackParams()) {
        const cb = await finishAuthCallback();
        if (cb.session) return cb.session;
        if (cb.error) { window.location.href = 'login'; return null; }
    }
    let { data: { session }, error } = await supabase.auth.getSession();
    // Google/Facebook থেকে ফিরে আসার সময় সেশন তৈরি হতে একটু দেরি হতে পারে
    if ((!session || error) && /access_token=|id_token=/.test(window.location.hash || '')) {
        await new Promise(r => setTimeout(r, 700));
        const retry = await supabase.auth.getSession();
        session = retry.data.session;
        error = retry.error;
    }
    if (!session || error) {
        // OAuth এরর থাকলে লগইন পেজে দেখানোর জন্য সেভ করুন
        try {
            const q = new URLSearchParams(window.location.search);
            const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
            const oauthErr = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error');
            if (oauthErr) sessionStorage.setItem('cvnova-oauth-error', oauthErr);
        } catch (e) {}
        // লগইন না থাকলে লগইনে পাঠাবে, সাথে ফেরার পেজ মনে রাখবে
        window.location.href = loginUrl();
        return null;
    }
    return session;
}

// ৬ক. OAuth থেকে ফিরে আসার পর URL-এ থাকা এরর বার্তা নেওয়া
export function takeOAuthError() {
    let msg = '';
    try {
        const q = new URLSearchParams(window.location.search);
        const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
        msg = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error') || '';
        if (!msg) {
            msg = sessionStorage.getItem('cvnova-oauth-error') || '';
            sessionStorage.removeItem('cvnova-oauth-error');
        }
    } catch (e) {}
    return msg;
}

// ৬খ. লগইন করা থাকলে সরাসরি ড্যাশবোর্ডে পাঠানো
export async function redirectIfSignedIn() {
    try {
        if (hasAuthCallbackParams()) {
            const cb = await finishAuthCallback();
            if (cb.session) { window.location.href = nextPage(); return true; }
        }
        const { data: { session } } = await supabase.auth.getSession();
        if (session) { window.location.href = nextPage(); return true; }
    } catch (e) {}
    return false;
}

// ৭. বর্তমান ইউজার চেক (যেকোনো পেজে ইউজারের নাম দেখানোর জন্য)
export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

// ৭গ. ক্যাশ করা ইউজার (নেটওয়ার্ক ছাড়া, সাথে সাথে পেজ দেখানোর জন্য)
export function getCachedUser() {
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.startsWith('sb-') && k.includes('-auth-token')) {
                const data = JSON.parse(localStorage.getItem(k));
                const u = data && (data.user || (data.currentSession && data.currentSession.user));
                if (u && (u.email || u.id)) return u;
            }
        }
    } catch (e) {}
    return null;
}

// ৭ক. ইউজার প্রোফাইল (নাম, হেডলাইন, যোগাযোগ) — Supabase user metadata + লোকাল ক্যাশ
export function profileKey(user) {
    return 'cvnova-profile-' + ((user && user.id) || 'guest');
}

export function loadProfile(user) {
    const meta = (user && user.user_metadata) || {};
    let cached = {};
    try { cached = JSON.parse(localStorage.getItem(profileKey(user))) || {}; } catch (e) {}
    return {
        fullName: meta.full_name || cached.fullName || '',
        headline: meta.headline || cached.headline || '',
        phone: meta.phone || cached.phone || '',
        location: meta.location || cached.location || '',
        linkedin: meta.linkedin || cached.linkedin || '',
        website: meta.website || cached.website || '',
        bio: meta.bio || cached.bio || '',
        level: meta.level || cached.level || '',
        skills: meta.skills || cached.skills || '',
        email: (user && user.email) || ''
    };
}

// ৭ক-১. প্রোফাইল ছবি (এই ব্রাউজারে সংরক্ষিত)
export function avatarKey(user) {
    return 'cvnova-avatar-' + ((user && user.id) || 'guest');
}
export function loadAvatar(user) {
    try {
        const u = user || getCachedUser();
        if (!u) return '';
        return localStorage.getItem(avatarKey(u)) || '';
    } catch (e) { return ''; }
}
export function saveAvatar(user, dataUrl) {
    try {
        const u = user || getCachedUser();
        if (!u) return;
        if (dataUrl) localStorage.setItem(avatarKey(u), dataUrl);
        else localStorage.removeItem(avatarKey(u));
    } catch (e) {}
}

// ৭খ. প্রোফাইল সেভ (Supabase metadata-তে, তাই অন্য ডিভাইসেও পাওয়া যায়)
export async function updateProfile(user, patch) {
    const clean = {
        fullName: String(patch.fullName || '').trim(),
        headline: String(patch.headline || '').trim(),
        phone: String(patch.phone || '').trim(),
        location: String(patch.location || '').trim(),
        linkedin: String(patch.linkedin || '').trim(),
        website: String(patch.website || '').trim(),
        bio: String(patch.bio || '').trim(),
        level: String(patch.level || '').trim(),
        skills: String(patch.skills || '').trim()
    };
    const res = await supabase.auth.updateUser({
        data: {
            full_name: clean.fullName,
            headline: clean.headline,
            phone: clean.phone,
            location: clean.location,
            linkedin: clean.linkedin,
            website: clean.website,
            bio: clean.bio,
            level: clean.level,
            skills: clean.skills
        }
    });
    if (!res.error) {
        try { localStorage.setItem(profileKey(user), JSON.stringify(clean)); } catch (e) {}
    }
    return res;
}

// ৭ঘ. সব ডিভাইস থেকে লগআউট
export async function signOutEverywhere() {
    try {
        await supabase.auth.signOut({ scope: 'global' });
    } catch (err) {
        console.error('Global logout error:', err);
    } finally {
        clearAuthSessionStorage();
        window.location.href = './';
    }
}

// ৮. Supabase এরrror message কে সহজ ইংরেজিতে বদলানো
export function authErrorMessage(message = '') {
    const m = String(message || '');
    if (/invalid login credentials/i.test(m)) return 'Wrong email or password. Please try again.';
    if (/email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox for the confirmation link.';
    if (/user already registered|already been registered/i.test(m)) return 'This email already has an account. Try signing in instead.';
    if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a minute and try again.';
    if (/password should be at least/i.test(m)) return 'Password must be at least 6 characters long.';
    if (/invalid email|unable to validate email/i.test(m)) return 'Please enter a valid email address.';
    if (/expired|invalid.*token|otp/i.test(m)) return 'This link is invalid or has expired. Please request a new one.';
    if (/network|fetch|failed to fetch/i.test(m)) return 'Network problem. Check your internet connection and try again.';
    if (/unable to exchange external code|unexpected_failure|server_error/i.test(m)) return 'Sign-in with this provider failed. Please try again, or use email and password.';
    if (/provider is not enabled|unsupported provider/i.test(m)) return 'This sign-in option is not turned on yet. Please use email and password.';
    if (/redirect.*not allowed|redirect_uri/i.test(m)) return 'Sign-in redirect is not set correctly. Please check the site settings.';
    if (/code verifier|code challenge|pkce/i.test(m)) return 'Sign-in link expired. Please try again.';
    return m || 'Something went wrong. Please try again.';
}
