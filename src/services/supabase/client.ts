export type SupabaseConfig = {
  url: string;
  anonKey: string;
};

export const supabaseConfig: SupabaseConfig = {
  url: "https://supabase.local",
  anonKey: "demo-anon-key",
};

export const supabaseClient = {
  config: supabaseConfig,
  channel: (name: string) => ({ name }),
};