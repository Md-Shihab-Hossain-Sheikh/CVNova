import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Supabase Dashboard → Project Settings → API
export const SUPABASE_URL = "https://nrgqfyetkixqfssyrazq.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_IRtovShiG_RoS7P-jpsRmw_3krZP7BO";

// PKCE flow: Google/Facebook sign-in returns a short ?code= link to the site,
// and supabase-js swaps it for a session on the page that loads.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true
    }
});
