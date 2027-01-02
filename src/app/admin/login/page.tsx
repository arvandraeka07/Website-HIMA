import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/admin/AuthShell";
import { LoginForm } from "@/components/admin/AuthForms";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { sanitizeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Masuk Pengurus",
  description: "Halaman masuk dashboard pengurus HIMA ITB AAS Indonesia.",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  link: "Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.",
  config: "Supabase belum dikonfigurasi pada server ini.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const next = sanitizeNextPath(sp.next, "/admin");
  const configured = getSupabaseConfig().configured;
  const errorMessage = sp.error ? ERROR_MESSAGES[sp.error] : undefined;

  return (
    <AuthShell
      title="Masuk ke dashboard."
      description="Khusus pengurus HIMA ITB AAS Indonesia yang terdaftar. Gunakan email dan kata sandi yang diberikan Super Admin."
      footer={
        <p className="text-muted">
          Belum memiliki akses?{" "}
          <span className="font-semibold text-ink">Hubungi Super Admin untuk mendapatkan undangan.</span>
        </p>
      }
    >
      {!configured ? (
        <div className="mb-5 rounded-2xl border-2 border-ink/15 bg-sun-soft px-4 py-3 text-sm leading-relaxed text-ink-soft">
          <p className="font-bold text-ink">Supabase belum dikonfigurasi</p>
          <p className="mt-1.5">
            Isi <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di{" "}
            <code className="font-mono text-xs">.env.local</code>, lalu jalankan ulang server.
          </p>
        </div>
      ) : null}

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-2xl border-2 border-danger/25 bg-danger-soft px-4 py-3 text-sm leading-relaxed text-danger"
        >
          {errorMessage}
        </div>
      ) : null}

      <LoginForm next={next} />

      <p className="mt-5 text-center text-xs">
        <Link
          href="/"
          className="font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4"
        >
          Kembali ke situs publik
        </Link>
      </p>
    </AuthShell>
  );
}
