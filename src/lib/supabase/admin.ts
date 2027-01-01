import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Klien service role — HANYA untuk server (manajemen pengguna oleh Super Admin
 * dan skrip backup). Jangan pernah diimpor dari komponen client.
 * Mengembalikan null bila SUPABASE_SERVICE_ROLE_KEY belum diisi.
 */
export function createAdminClient(): SupabaseClient | null {
  const { url, configured } = getSupabaseConfig();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!configured || serviceKey.length < 20) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function isAdminClientConfigured(): boolean {
  return createAdminClient() !== null;
}
