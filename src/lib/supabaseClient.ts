// ─── Supabase client ──────────────────────────────────────────────────────────
// The Supabase client is initialised only when both public env vars are present.
// Components check `supabase !== null` before calling Auth methods.
// No service-role key or secrets belong here.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/config/env";

export const supabase: SupabaseClient | null =
  env.supabaseUrl && env.supabaseAnonKey
    ? createClient(env.supabaseUrl, env.supabaseAnonKey)
    : null;
