import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { SquiggleDoodle, StarDoodle } from "@/components/ui/Doodles";
import { AlbumCard, NewsCard, ProgramCard } from "@/components/public/cards";
import { SITE } from "@/lib/constants";
import { ORGANIZATION_FUNCTIONS } from "@/lib/verified-data";
import {
  getLatestNews,
  getPublicAlbums,
  getPublicAssociations,
  getPublishedPrograms,
} from "@/lib/queries/public";

export const revalidate = 60;

const STATS = [
  { value: "18 Okt", suffix: "2020", label: "Tahun didirikan", tone: "bg-forest-soft" },
  { value: "05", suffix: "HMP", label: "Program studi dalam ekosistem", tone: "bg-sun-soft" },
  { value: "06", suffix: "Tujuan", label: "Tujuan organisasi", tone: "bg-clay-soft" },
  { value: "01", suffix: "Tahun", label: "Periode kepengurusan", tone: "bg-cream-deep" },
];

const MARQUEE_ITEMS = [
  "Kolaborasi",
  "Pengembangan Potensi",
  "Penyaluran Aspirasi",
  "HIMA ITB AAS Indonesia",
];

export default async function HomePage() {
  const [programs, latestNews, associations, albums] = await Promise.all([
    getPublishedPrograms(),
    getLatestNews(3),
    getPublicAssociations(),
    getPublicAlbums(),
  ]);

  const previewAlbums = albums.slice(0, 3);

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="on-dark relative overflow-hidden bg-forest text-cream">
        <div className="hero-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-36 -top-36 hidden h-[560px] w-[560px] rounded-full border-[3px] border-dashed border-cream/10 lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-forest-deep/50 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-editorial relative z-10 grid gap-14 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-20 lg:pt-20">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="inline-flex items-center gap-2.5 rounded-full border-2 border-cream/20 bg-forest-deep/50 px-4 py-2 text-xs font-semibold text-cream">
                <Sparkles className="h-4 w-4 text-sun" aria-hidden="true" />
                Himpunan Mahasiswa · ITB AAS Indonesia
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-6 font-display text-[2.65rem] leading-[1.02] tracking-[-0.035em] sm:text-6xl sm:leading-[0.98] lg:text-[4.75rem] lg:leading-[0.96]">
                Bersama bertumbuh, berkarya, dan <em className="highlight">berdampak.</em>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
                {SITE.heroDescription}
              </p>
            </Reveal>
            <Reveal delay={0.24} className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/program-kerja"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-ink bg-sun px-6 py-3.5 text-sm font-bold text-ink shadow-[3px_4px_0_0_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5 hover:bg-[#f7d475]"
              >
                Jelajahi program kerja
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tentang"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-cream/35 px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-cream hover:text-forest"
              >
                Kenali HIMA
              </Link>
            </Reveal>
            <Reveal delay={0.3}>
              <ul className="mt-10 flex flex-wrap gap-2.5 text-xs font-semibold text-cream/85">
                <li className="rounded-full bg-cream/10 px-3.5 py-2">Didirikan {SITE.founded}</li>
                <li className="rounded-full bg-cream/10 px-3.5 py-2">Kartasura, Sukoharjo</li>
                <li className="rounded-full bg-cream/10 px-3.5 py-2">{SITE.instagramHandle}</li>
              </ul>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.18} y={28}>
              <figure className="relative mx-auto max-w-sm">
                <div className="tape left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 -rotate-2 rounded-sm" aria-hidden="true" />
                <StarDoodle className="absolute -right-5 -top-6 z-20 h-12 w-12 rotate-12 text-sun drop-shadow-[2px_2px_0_rgba(0,0,0,0.25)]" />

                <div className="relative rotate-[1.5deg] rounded-[2rem] border-2 border-ink/20 bg-paper p-7 text-ink shadow-[8px_10px_0_0_rgba(0,0,0,0.28)] transition-transform duration-500 hover:rotate-0 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full border-2 border-ink/10 bg-sun px-3 py-1 text-[11px] font-bold leading-none text-ink">
                      Lambang Resmi
                    </span>
                    <span className="font-display text-2xl leading-none text-forest">2027</span>
                  </div>
                  <Image
                    src="/images/logo-hima.png"
                    alt={`Lambang ${SITE.name}`}
                    width={448}
                    height={448}
                    priority
                    className="mx-auto mt-5 h-48 w-48 object-contain sm:h-56 sm:w-56"
                  />
                  <figcaption className="mt-6 border-t-2 border-dashed border-line pt-4 text-center text-xs font-medium leading-relaxed text-muted">
                    Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia
                  </figcaption>
                </div>

                <div className="absolute -bottom-5 -left-5 z-20 hidden -rotate-6 rounded-full border-2 border-ink bg-clay px-4 py-2 text-xs font-bold text-ink shadow-[3px_4px_0_0_rgba(0,0,0,0.3)] sm:block">
                  Est. 2020 · Sukoharjo
                </div>
              </figure>
            </Reveal>
          </div>
        </div>

        {/* Pita berjalan */}
        <div className="relative z-10 overflow-hidden border-t-2 border-cream/15 bg-forest-deep/60 py-3.5">
          <div className="flex w-max animate-marquee whitespace-nowrap">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1 ? "true" : undefined}>
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${copy}-${item}`} className="flex items-center gap-6 px-6">
                    <span className="font-display text-lg text-cream">{item}</span>
                    <StarDoodle className="h-4 w-4 text-sun" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section aria-label="HIMA dalam angka" className="bg-paper py-12 sm:py-16">
        <div className="container-editorial grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.05}>
              <div
                className={`h-full rounded-[1.5rem] border-2 border-ink/10 p-5 shadow-[4px_5px_0_0_rgba(58,90,64,0.14)] sm:p-6 ${stat.tone}`}
              >
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  <span className="nums font-display text-4xl leading-none text-ink sm:text-5xl">
                    {stat.value}
                  </span>
                  <span className="rounded-full border-2 border-ink/10 bg-paper/75 px-2.5 py-1 text-[11px] font-bold leading-none text-forest">
                    {stat.suffix}
                  </span>
                </p>
                <p className="mt-3 text-sm font-medium leading-snug text-ink-soft/75">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================== TENTANG ============================== */}
      <section className="bg-paper pb-20 pt-6 sm:pb-24 sm:pt-8">
        <div className="container-editorial grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                index="01"
                eyebrow="Tentang HIMA"
                title={
                  <>
                    Ruang tumbuh, ruang <em className="highlight">berkarya.</em>
                  </>
                }
                description="HIMA adalah organisasi tingkat jurusan yang bekerja sama dengan BEM dan bertujuan membentuk mahasiswa dengan kepribadian serta pola pikir yang sesuai disiplin ilmu."
              />
              <Link
                href="/tentang"
                className="btn-pop mt-7"
              >
                Selengkapnya tentang HIMA
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <div className="rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/60 p-4 sm:p-5">
                <p className="eyebrow px-2 pb-2 pt-1 text-forest">Lima fungsi HIMA</p>
                <ol className="space-y-2.5">
                  {ORGANIZATION_FUNCTIONS.map((fungsi, index) => (
                    <li
                      key={fungsi}
                      className="flex items-start gap-4 rounded-2xl border-2 border-ink/8 bg-paper px-4 py-3.5 shadow-[3px_4px_0_0_rgba(58,90,64,0.1)]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest font-display text-sm text-cream">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="pt-0.5 text-[15px] font-medium leading-relaxed text-ink">{fungsi}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== PROGRAM KERJA ============================== */}
      <section className="bg-forest-soft/70 py-20 sm:py-24">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                index="02"
                eyebrow="Program Kerja 2027"
                title={
                  <>
                    Empat agenda, satu <em className="highlight">arah.</em>
                  </>
                }
                description="Program kerja HIMA Tahun 2027 sebagaimana tercantum dalam lampiran AD/ART HIMA 2027."
              />
            </Reveal>
            <Reveal delay={0.1}>
              <Link href="/program-kerja" className="btn-soft shrink-0">
                Semua program kerja
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {programs.length > 0 ? (
            <div className="mt-11 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {programs.slice(0, 8).map((program, index) => (
                <Reveal key={program.id} delay={index * 0.06} className="h-full">
                  <ProgramCard program={program} index={index + 1} />
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-11"
              title="Program kerja belum dipublikasikan."
              description="Program kerja yang telah dipublikasikan oleh pengurus akan tampil di bagian ini."
            />
          )}
        </div>
      </section>

      {/* ============================== BERITA ============================== */}
      <section className="bg-paper py-20 sm:py-24">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                index="03"
                eyebrow="Berita Terbaru"
                title={
                  <>
                    Kabar dari <em className="highlight">HIMA.</em>
                  </>
                }
                description="Informasi resmi, liputan kegiatan, dan kabar terbaru dari Himpunan Mahasiswa ITB AAS Indonesia."
              />
            </Reveal>
            <Reveal delay={0.1}>
              <Link href="/berita" className="btn-soft shrink-0">
                Semua berita
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {latestNews.length > 0 ? (
            <div className="mt-11 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((article, index) => (
                <Reveal key={article.id} delay={index * 0.07} className="h-full">
                  <NewsCard article={article} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="mt-11">
              <EmptyState
                title="Belum ada berita yang dipublikasikan."
                description="Kabar terbaru HIMA akan hadir di sini. Sementara itu, ikuti kegiatan kami melalui Instagram resmi @hima_itbaas."
                action={
                  <a
                    href={SITE.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pop"
                  >
                    Kunjungi Instagram HIMA
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                }
              />
            </Reveal>
          )}
        </div>
      </section>

      {/* ============================== GALERI (jika ada) ============================== */}
      {previewAlbums.length > 0 ? (
        <section className="bg-cream-deep/60 py-20 sm:py-24">
          <div className="container-editorial">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <Reveal>
                <SectionHeading
                  index="04"
                  eyebrow="Galeri"
                  title={
                    <>
                      Jejak <em className="highlight">kegiatan.</em>
                    </>
                  }
                  description="Dokumentasi kegiatan dan momen kebersamaan HIMA ITB AAS Indonesia."
                />
              </Reveal>
              <Reveal delay={0.1}>
                <Link href="/galeri" className="btn-soft shrink-0">
                  Semua album
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
            <div className="mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {previewAlbums.map((album, index) => (
                <Reveal key={album.id} delay={index * 0.07} className="h-full">
                  <AlbumCard album={album} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ============================== EKOSISTEM HMP ============================== */}
      <section className="bg-paper py-8 sm:py-10">
        <div className="container-editorial">
          <Reveal>
            <div className="on-dark relative overflow-hidden rounded-[2.5rem] bg-forest-deep px-6 py-14 text-cream sm:px-10 lg:px-14">
              <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
              <StarDoodle className="absolute right-8 top-8 hidden h-10 w-10 rotate-12 text-sun md:block" />
              <div className="relative z-10">
                <SectionHeading
                  index={previewAlbums.length > 0 ? "05" : "04"}
                  eyebrow="Ekosistem HMP"
                  tone="dark"
                  title={
                    <>
                      Lima himpunan, satu <em className="highlight">ekosistem.</em>
                    </>
                  }
                  description="HIMA ITB AAS Indonesia bersama lima Himpunan Mahasiswa Program Studi (HMP) bergerak dalam ekosistem kemahasiswaan Institut Teknologi Bisnis AAS Indonesia."
                />

                <Reveal delay={0.1} className="mt-10">
                  <ul className="space-y-2">
                    {associations.map((association, index) => (
                      <li
                        key={association.id}
                        className="grid grid-cols-[2.5rem_1fr] items-center gap-3 rounded-2xl border-2 border-cream/10 bg-white/[0.04] px-4 py-3.5 transition-colors hover:border-sun/40 hover:bg-white/[0.08] sm:grid-cols-[3rem_1fr_1.2fr] sm:gap-5"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun text-xs text-ink">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-xl leading-tight text-cream sm:text-2xl">
                          {association.name}
                        </span>
                        <span className="col-start-2 text-sm leading-relaxed text-cream/70 sm:col-start-auto sm:text-right">
                          {association.full_name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="bg-paper pb-16 pt-6 sm:pb-20">
        <div className="container-editorial">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] border-2 border-ink/10 bg-sun px-6 py-12 text-ink sm:px-10 lg:px-14 lg:py-16">
              <div className="dot-grid absolute inset-0 opacity-30" aria-hidden="true" />
              <SquiggleDoodle className="absolute -bottom-1 right-8 hidden rotate-[-4deg] text-forest/30 lg:block" />
              <StarDoodle className="absolute right-10 top-8 hidden h-10 w-10 rotate-12 text-forest md:block" />
              <Image
                src="/images/logo-hima.png"
                alt=""
                width={288}
                height={288}
                loading="lazy"
                className="pointer-events-none absolute -bottom-12 -right-8 hidden h-72 w-72 object-contain opacity-15 lg:block"
                aria-hidden="true"
              />
              <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 bg-paper/70 px-3.5 py-1.5 text-xs font-bold">
                    Terhubung dengan HIMA
                  </p>
                  <h2 className="mt-4 font-display text-4xl leading-[1.02] sm:text-5xl">
                    Mari bertumbuh dan berkarya bersama.
                  </h2>
                  <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-ink/75 sm:text-base">
                    Ikuti perjalanan organisasi, program kerja, dan kegiatan terbaru HIMA ITB AAS
                    Indonesia melalui kanal resmi kami.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                  <a
                    href={SITE.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pop"
                  >
                    {SITE.instagramHandle}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <Link
                    href="/kontak"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-cream"
                  >
                    Hubungi kami
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
