import { supabase } from './supabaseClient.js';

// ১. লগইন
export async function signInUser(email, password) {
    return await supabase.auth.signInWithPassword({ email, password });
}

// ২. রেজিস্ট্রেশন
export async function signUpUser(email, password, fullName) {
    return await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
    });
}

// ৩. লগআউট (লগআউট হয়ে সরাসরি হোম পেজে চলে যাবে)
export async function signOutUser() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) console.error("Supabase logout error:", error);
    } catch (err) {
        console.error("Network error during logout:", err);
    } finally {
        // যেকোনো অবস্থায় ব্রাউজার ক্যাশ এবং সেশন ক্লিয়ার করবে
        localStorage.clear();
        sessionStorage.clear();
        // হোম পেজে রিডাইরেক্ট করবে (লিডিং স্ল্যাশ বাদ দেওয়া হয়েছে)
        window.location.href = 'index.html'; 
    }
}

// ৪. সেশন চেক (যেসব পেজে লগইন বাধ্যতামূলক)
export async function checkSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (!session || error) {
        // লগইন না থাকলে লগইনে পাঠাবে (লিডিং স্ল্যাশ বাদ দেওয়া হয়েছে)
        window.location.href = 'login.html'; 
        return null;
    }
    return session;
}

// ৫. বর্তমান ইউজার চেক (যেকোনো পেজে ইউজারের নাম দেখানোর জন্য)
export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}