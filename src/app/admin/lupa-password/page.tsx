import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/admin/AuthShell";
import { ForgotPasswordForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi",
  description: "Atur ulang kata sandi dashboard pengurus HIMA ITB AAS Indonesia.",
  robots: { index: false, follow: false },
};

export default function LupaPasswordPage() {
  return (
    <AuthShell
      title="Atur ulang kata sandi."
      description="Masukkan email yang terdaftar sebagai pengurus. Kami akan mengirim tautan untuk membuat kata sandi baru."
      footer={
        <Link
          href="/admin/login"
          className="font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4"
        >
          ← Kembali ke halaman masuk
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
