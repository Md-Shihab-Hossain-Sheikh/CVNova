import { supabase } from './supabaseClient.js';

// ১. লগইন
export async function signInUser(email, password) {
    return await supabase.auth.signInWithPassword({ email, password });
}

// ১ক. Google / Facebook দিয়ে সরাসরি লগইন
export async function signInWithProvider(provider) {
    // লগইন শেষে সরাসরি ড্যাশবোর্ডে নিয়ে যায়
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

// ৬. সেশন চেক (যেসব পেজে লগইন বাধ্যতামূলক)
export async function checkSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (!session || error) {
        // লগইন না থাকলে লগইনে পাঠাবে (লিডিং স্ল্যাশ বাদ দেওয়া হয়েছে)
        window.location.href = 'login'; 
        return null;
    }
    return session;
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
    return m || 'Something went wrong. Please try again.';
}
