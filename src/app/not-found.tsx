import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/constants";
import { BintangKampus } from "@/components/ui/BintangKampus";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan",
  description: "Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="bg-mading flex min-h-screen flex-col text-ink">
      <header>
        <div className="container-editorial flex h-20 items-center justify-between gap-4">
          <Link href="/" prefetch={false} className="flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={40} height={40} className="h-9 w-9 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl text-ink">HIMA</span>
              <span className="mt-1 text-[10px] font-bold text-muted">ITB AAS Indonesia</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-forest transition-colors hover:border-forest/40 hover:bg-forest-soft"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <p className="eyebrow text-forest">Halaman tidak ditemukan · 404</p>
            <h1 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] sm:text-5xl">
              Halaman ini bolos. Balik ke beranda, yuk.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
              Tautannya mungkin berubah, sudah dihapus, atau belum pernah ada. Mari kembali ke
              mading utama {SITE.shortName}.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/" className="btn-pop">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke beranda
              </Link>
              <Link href="/berita" className="btn-soft">
                Lihat kabar terbaru
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="flex md:col-span-4 md:justify-end">
            <div className="relative">
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" aria-hidden="true" />
              <div className="rounded-[6px] border border-line bg-paper px-7 pb-6 pt-8 shadow-[0_16px_28px_-22px_rgba(31,42,34,0.5)]">
                <BintangKampus className="mx-auto h-28 w-28 -rotate-3 sm:h-32 sm:w-32" />
                <span className="mt-4 block text-center text-xs font-semibold text-muted">
                  Bintang Kampus ikut bingung
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="container-editorial flex min-h-16 flex-col justify-center gap-1 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2027 {SITE.name}</span>
          <span className="font-semibold">Jl. Slamet Riyadi 361, Kartasura</span>
        </div>
      </footer>
    </div>
  );
}
