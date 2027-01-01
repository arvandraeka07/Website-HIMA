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

/**
 * URL publik situs untuk metadata/OG. Urutan: env eksplisit, domain produksi Vercel,
 * URL deployment Vercel, lalu localhost untuk pengembangan.
 */
export function getSiteUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = (
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    process.env.VERCEL_URL ??
    ""
  ).trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;

  return "http://localhost:3000";
}
