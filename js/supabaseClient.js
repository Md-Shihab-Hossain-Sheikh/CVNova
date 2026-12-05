import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// তোমার Supabase Dashboard থেকে প্রজেক্টের URL এবং Anon Key কপি করে এখানে বসাও
const SUPABASE_URL = "https://nrgqfyetkixqfssyrazq.supabase.co"; 
const SUPABASE_ANON_KEY = "sb_publishable_IRtovShiG_RoS7P-jpsRmw_3krZP7BO"; 

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);