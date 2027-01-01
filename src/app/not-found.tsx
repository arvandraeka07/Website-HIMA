import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/constants";
import { StarDoodle } from "@/components/ui/Doodles";

export default function NotFound() {
  return (
    <div className="on-dark relative flex min-h-screen flex-col overflow-hidden bg-forest text-cream">
      <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <StarDoodle className="pointer-events-none absolute right-[14%] top-28 hidden h-12 w-12 rotate-12 text-sun lg:block" />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-[420px] w-[420px] rounded-full bg-forest-deep/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full border-[3px] border-dashed border-cream/10"
        aria-hidden="true"
      />

      <header className="relative z-10">
        <div className="container-editorial flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name} — Beranda`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-paper">
              <Image src="/images/logo-hima.png" alt="" width={40} height={40} className="h-9 w-9 object-contain" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl text-cream">HIMA</span>
              <span className="mt-1 text-[10px] font-bold text-cream/65">ITB AAS Indonesia</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border-2 border-cream/25 px-4 py-2 text-sm font-semibold text-cream/85 transition-colors hover:border-sun hover:bg-sun hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center">
        <div className="container-editorial grid gap-10 py-16 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8">
            <p className="eyebrow inline-flex rounded-full border-2 border-cream/20 bg-forest-deep/50 px-4 py-2 text-sun">
              Galat 404
            </p>
            <p className="mt-6 font-display text-[7.5rem] leading-[0.85] tracking-[-0.03em] text-cream sm:text-[11rem]">
              4<em className="highlight">0</em>4
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-4xl leading-[1.02] sm:text-5xl">
              Halaman yang Anda cari tidak ditemukan.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream/80">
              Mungkin tautannya berubah, sudah dihapus, atau belum pernah ada. Mari kembali ke
              halaman utama {SITE.shortName}.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-6 py-3.5 text-sm font-bold text-ink shadow-[3px_4px_0_0_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5"
              >
                Beranda
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/berita"
                className="inline-flex items-center gap-2 rounded-full border-2 border-cream/35 px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-cream hover:text-forest"
              >
                Lihat berita
              </Link>
            </div>
          </div>
          <div className="hidden justify-end md:col-span-4 md:flex">
            <div className="rotate-3 rounded-[2rem] border-2 border-ink/25 bg-paper p-8 text-ink shadow-[8px_10px_0_0_rgba(0,0,0,0.28)]">
              <Image
                src="/images/logo-hima.png"
                alt={`Lambang ${SITE.name}`}
                width={220}
                height={220}
                className="h-40 w-40 object-contain"
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t-2 border-cream/15">
        <div className="container-editorial flex h-16 items-center justify-between text-xs text-cream/65">
          <span>© 2027 {SITE.name}</span>
          <span className="font-semibold">Jl. Slamet Riyadi 361, Kartasura</span>
        </div>
      </footer>
    </div>
  );
}
