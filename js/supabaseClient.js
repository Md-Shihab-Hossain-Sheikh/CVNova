import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Supabase Dashboard → Project Settings → API
const SUPABASE_URL = "https://nrgqfyetkixqfssyrazq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_IRtovShiG_RoS7P-jpsRmw_3krZP7BO";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
