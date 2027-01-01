"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Klien Supabase untuk komponen client (mis. unggah gambar langsung ke Storage).
 * Melempar error bila env belum diisi.
 */
export function createSupabaseBrowserClient(): SupabaseClient {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    throw new Error("Supabase belum dikonfigurasi. Isi .env.local terlebih dahulu.");
  }
  return createBrowserClient(url, anonKey);
}
