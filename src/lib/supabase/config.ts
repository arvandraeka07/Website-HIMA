export interface SupabaseConfig {
  url: string;
  anonKey: string;
  configured: boolean;
}

/**
 * Dibaca saat runtime (bukan konstanta modul) agar env yang diisi setelah build
 * tetap terbaca di server.
 */
export function getSupabaseConfig(): SupabaseConfig {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  const configured = Boolean(url.startsWith("http") && anonKey.length > 20);
  return { url, anonKey, configured };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}

export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").trim();
  return raw.replace(/\/+$/, "");
}
