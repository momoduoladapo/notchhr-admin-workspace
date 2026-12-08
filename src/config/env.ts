// ─── Environment configuration ────────────────────────────────────────────────
// Single source of truth for all env-derived values.
// Import this instead of accessing import.meta.env directly in components.

export const env = {
  /** Base URL for all backend API requests (no trailing slash). */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string | undefined,

  /** When true (or when apiBaseUrl is empty), services use fixture data. */
  isMockApi:
    import.meta.env.VITE_MOCK_API === "true" ||
    !import.meta.env.VITE_API_BASE_URL,

  /** localStorage key for the session token. */
  tokenKey: (import.meta.env.VITE_TOKEN_KEY as string | undefined) ?? "nthr-session-token",

  /** True when running in Vite dev server. */
  isDev: import.meta.env.DEV,

  /** True when building for production. */
  isProd: import.meta.env.PROD,

  // ── Supabase ──────────────────────────────────────────────────────────────
  /** Supabase project URL. Never a secret — safe to expose in the browser. */
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,

  /** Supabase anon/public key. Never a secret — safe to expose in the browser. */
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,

  // ── Product switcher ──────────────────────────────────────────────────────
  /** Optional NotchBooks address for this build (for example a test environment). Unset means the live NotchBooks application (src/config/products.ts). */
  notchBooksUrl: import.meta.env.VITE_NOTCHBOOKS_URL as string | undefined,

  /** True when both Supabase vars are present — SSO buttons become active. */
  isSupabaseConfigured: !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
} as const;
