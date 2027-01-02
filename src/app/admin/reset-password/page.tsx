import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/admin/AuthShell";
import { ResetPasswordForm } from "@/components/admin/AuthForms";
import { getStaffProfile } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Kata Sandi Baru",
  description: "Buat kata sandi baru untuk dashboard pengurus HIMA ITB AAS Indonesia.",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  const configured = getSupabaseConfig().configured;
  const profile = configured ? await getStaffProfile() : null;

  return (
    <AuthShell
      title="Buat kata sandi baru."
      description={
        profile
          ? `Atur kata sandi baru untuk akun ${profile.email}.`
          : "Masukkan kata sandi baru untuk akun Anda. Tautan atur ulang harus dibuka langsung dari email."
      }
    >
      {profile ? (
        <ResetPasswordForm />
      ) : (
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            Sesi atur ulang tidak ditemukan atau sudah kedaluwarsa. Buka kembali tautan yang dikirim ke
            email Anda, atau minta tautan baru.
          </p>
          <Link
            href="/admin/lupa-password"
            className="inline-flex w-full items-center justify-center rounded-full border-2 border-ink bg-forest px-5 py-3.5 text-sm font-bold text-cream shadow-[3px_4px_0_0_var(--color-ink)] transition-colors hover:bg-forest-deep"
          >
            Minta tautan baru
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
