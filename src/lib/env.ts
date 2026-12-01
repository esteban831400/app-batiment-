export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  demoSecret: process.env.DEMO_SESSION_SECRET ?? "baticore-demo-secret-change-me-please-32c",
};

/** Vrai si un backend Supabase est configuré ; sinon l'app tourne en mode démo autonome. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
