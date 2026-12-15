
const SUPABASE_URL =
  "https://vyrafdvpaumcwszbuigs.supabase.co";

const SUPABASE_KEY =
  "YOUR_EXISTING_PUBLISHABLE_KEY";

if (!window.supabase) {
  throw new Error("Supabase library failed to load");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
