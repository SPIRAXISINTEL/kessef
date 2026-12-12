import { supabaseClient } from "./client";

export const supabaseAuth = {
  client: supabaseClient,
  signInWithJwt: (jwt: string) => Promise.resolve({ accessToken: jwt, provider: "supabase" }),
  signOut: () => Promise.resolve({ ok: true }),
};