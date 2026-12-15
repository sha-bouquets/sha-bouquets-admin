
const SUPABASE_URL =
  "https://vyrafdvpaumcwszbuigs.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_4ScotQrMGF3HdcxKn6V1ig_n5ZqzYWt";

if (!window.supabase) {
  throw new Error("Supabase library failed to load");
}

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
