import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/constants";
import { BintangKampus } from "@/components/ui/BintangKampus";

export default function NotFound() {
  return (
    <div className="on-dark flex min-h-screen flex-col bg-forest text-cream">
      <header>
        <div className="container-editorial flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={40} height={40} className="h-9 w-9 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl text-cream">HIMA</span>
              <span className="mt-1 text-[10px] font-bold text-cream/80">ITB AAS Indonesia</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-4 py-2 text-sm font-semibold text-cream transition-colors hover:border-sun hover:bg-sun hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <p className="font-mono text-sm font-semibold text-sun">Halaman tidak ditemukan · 404</p>
            <h1 className="mt-5 max-w-2xl font-display text-4xl leading-[1.02] sm:text-5xl">
              Halaman yang Anda cari tidak ditemukan.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream/80">
              Mungkin tautannya berubah, sudah dihapus, atau belum pernah ada. Mari kembali ke
              halaman utama {SITE.shortName}.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-6 py-3.5 text-sm font-bold text-ink transition-transform duration-200 hover:-translate-y-0.5"
              >
                Beranda
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/berita"
                className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-cream hover:text-forest"
              >
                Lihat berita
              </Link>
            </div>
          </div>
          <div className="flex md:col-span-4 md:justify-end">
            <div className="relative rounded-[2rem] bg-paper p-8">
              <BintangKampus className="h-28 w-28 -rotate-6 sm:h-32 sm:w-32" />
              <span className="mt-4 block text-center text-xs font-semibold text-muted">
                Bintang Kampus ikut bingung
              </span>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-cream/15">
        <div className="container-editorial flex min-h-16 flex-col justify-center gap-1 py-4 text-xs text-cream/80 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2027 {SITE.name}</span>
          <span className="font-semibold">Jl. Slamet Riyadi 361, Kartasura</span>
        </div>
      </footer>
    </div>
  );
}
