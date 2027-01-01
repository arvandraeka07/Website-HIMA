import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { BintangKampus } from "@/components/ui/BintangKampus";
import { AlbumCard, NewsCard } from "@/components/public/cards";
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
  { value: "18 Okt 2020", label: "Hari didirikan" },
  { value: "5 HMP", label: "Himpunan program studi dalam ekosistem" },
  { value: "4 program", label: "Program kerja tahun 2027" },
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
        <div className="container-editorial grid gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-16 lg:pt-16">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-cream/85">
              Himpunan Mahasiswa · ITB AAS Indonesia
            </p>
            <h1 className="mt-5 font-display text-[2.65rem] leading-[1.02] tracking-[-0.035em] sm:text-6xl sm:leading-[0.98] lg:text-[4.75rem] lg:leading-[0.96]">
              Bersama bertumbuh, berkarya, dan <em className="highlight">berdampak.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
              {SITE.heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/program-kerja"
                className="inline-flex items-center gap-2.5 rounded-full border-2 border-ink bg-sun px-6 py-3.5 text-sm font-bold text-ink shadow-[3px_4px_0_0_rgba(0,0,0,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#f7d475]"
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
            </div>
            <ul className="mt-9 flex flex-wrap gap-2.5 text-xs font-semibold text-cream/90">
              <li className="rounded-full bg-cream/10 px-3.5 py-2">Didirikan {SITE.founded}</li>
              <li className="rounded-full bg-cream/10 px-3.5 py-2">Kartasura, Sukoharjo</li>
              <li className="rounded-full bg-cream/10 px-3.5 py-2">{SITE.instagramHandle}</li>
            </ul>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.1} y={24}>
              <figure className="group relative mx-auto max-w-sm">
                <div className="tape left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 -rotate-2 rounded-sm" aria-hidden="true" />
                <BintangKampus className="absolute -right-4 -top-6 z-20 h-16 w-16 rotate-6 drop-shadow-[2px_2px_0_rgba(0,0,0,0.2)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" />

                <div className="relative rotate-[1.5deg] rounded-[2rem] border border-ink/20 bg-paper p-7 text-ink shadow-[8px_10px_0_0_rgba(0,0,0,0.28)] transition-transform duration-500 group-hover:rotate-0 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-sun px-3 py-1 text-[11px] font-bold leading-none text-ink">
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
                  <figcaption className="mt-6 border-t border-dashed border-line pt-4 text-center text-xs font-medium leading-relaxed text-muted">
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

        {/* Pita berjalan — satu-satunya gerak dekoratif di beranda */}
        <div className="relative z-10 overflow-hidden border-t border-cream/15 bg-forest-deep/60 py-3">
          <div className="flex w-max animate-marquee whitespace-nowrap">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1 ? "true" : undefined}>
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${copy}-${item}`} className="flex items-center gap-5 px-5">
                    <span className="font-display text-base text-cream sm:text-lg">{item}</span>
                    <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== STATS ============================== */}
      <section aria-label="HIMA dalam angka" className="border-b border-ink/10 bg-paper py-8 sm:py-10">
        <div className="container-editorial">
          <dl className="grid gap-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
            {STATS.map((stat, index) => (
              <div key={stat.label} className={index === 0 ? "sm:pr-8" : "sm:px-8"}>
                <dt className="text-sm font-medium text-muted">{stat.label}</dt>
                <dd className="nums mt-1.5 font-display text-3xl leading-none text-ink sm:text-[2.4rem]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================== TENTANG ============================== */}
      <section className="bg-paper py-16 sm:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              title="Ruang tumbuh, ruang berkarya."
              description="HIMA adalah organisasi tingkat jurusan yang bekerja sama dengan BEM dan bertujuan membentuk mahasiswa dengan kepribadian serta pola pikir yang sesuai disiplin ilmu."
            />
            <Link href="/tentang" className="btn-pop mt-7">
              Selengkapnya tentang HIMA
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="card-flat bg-forest-soft/60 p-6 sm:p-7">
              <h3 className="font-display text-xl leading-none text-ink">Lima fungsi HIMA</h3>
              <ul className="mt-3 divide-y divide-forest/10">
                {ORGANIZATION_FUNCTIONS.map((fungsi) => (
                  <li key={fungsi} className="flex gap-3 py-3 last:pb-0">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest" aria-hidden="true" />
                    <p className="text-[15px] leading-relaxed text-ink">{fungsi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== PROGRAM KERJA ============================== */}
      <section className="bg-forest-soft/60 py-16 sm:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              title="Empat agenda, satu arah."
              description="Program kerja HIMA Tahun 2027 sebagaimana tercantum dalam lampiran AD/ART HIMA 2027."
            />
            <Link href="/program-kerja" className="btn-soft shrink-0 self-start sm:self-auto">
              Semua program kerja
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {programs.length > 0 ? (
            <ol className="mt-9 grid gap-x-10 gap-y-0 border-l-2 border-forest/20 pl-6 sm:grid-cols-2">
              {programs.slice(0, 8).map((program) => (
                <li key={program.id} className="relative pb-7 last:pb-0">
                  <span
                    className="absolute -left-6 top-1.5 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-forest bg-sun"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-forest">
                    {program.schedule_label ?? "Jadwal menyusul"}
                  </p>
                  <h3 className="mt-1 font-display text-[1.45rem] leading-tight text-ink">
                    {program.title}
                  </h3>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              className="mt-9"
              title="Program kerja belum dipublikasikan."
              description="Program kerja yang telah dipublikasikan oleh pengurus akan tampil di bagian ini."
            />
          )}
        </div>
      </section>

      {/* ============================== BERITA ============================== */}
      <section className="bg-paper py-16 sm:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              title="Kabar dari HIMA."
              description="Informasi resmi, liputan kegiatan, dan kabar terbaru dari Himpunan Mahasiswa ITB AAS Indonesia."
            />
            <Link href="/berita" className="btn-soft shrink-0 self-start sm:self-auto">
              Semua berita
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {latestNews.length > 0 ? (
            <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-9"
              title="Belum ada kabar baru."
              description="Kabar terbaru HIMA akan segera hadir di sini. Sementara itu, ikuti kegiatan kami lewat Instagram resmi."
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
          )}
        </div>
      </section>

      {/* ============================== GALERI ============================== */}
      <section className="bg-cream-deep/60 py-16 sm:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              title="Jejak kegiatan."
              description="Dokumentasi kegiatan dan momen kebersamaan HIMA ITB AAS Indonesia."
            />
            {previewAlbums.length > 0 ? (
              <Link href="/galeri" className="btn-soft shrink-0 self-start sm:self-auto">
                Semua album
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {previewAlbums.length > 0 ? (
            <div className="mt-9 grid gap-6 px-1 sm:grid-cols-2 sm:px-2 lg:grid-cols-3">
              {previewAlbums.map((album, index) => (
                <AlbumCard key={album.id} album={album} tilt={index % 2 === 0 ? "left" : "right"} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-9"
              title="Album foto sedang kami rapikan."
              description="Dokumentasi kegiatan segera hadir di sini. Sementara itu, mampir ke Instagram kami untuk melihat keseruannya."
              action={
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-soft"
                >
                  {SITE.instagramHandle}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              }
            />
          )}
        </div>
      </section>

      {/* ============================== EKOSISTEM HMP ============================== */}
      <section className="bg-paper py-12 sm:py-16">
        <div className="container-editorial">
          <div className="on-dark rounded-[2rem] bg-forest-deep px-6 py-11 text-cream sm:px-10 sm:py-12">
            <SectionHeading
              tone="dark"
              title="Lima himpunan, satu ekosistem."
              description="HIMA ITB AAS Indonesia bersama lima Himpunan Mahasiswa Program Studi (HMP) bergerak dalam ekosistem kemahasiswaan Institut Teknologi Bisnis AAS Indonesia."
            />

            <ul className="mt-8 border-t border-cream/10">
              {associations.map((association) => (
                <li
                  key={association.id}
                  className="grid gap-1 border-b border-cream/10 py-4 sm:grid-cols-[1fr_1.2fr] sm:items-baseline sm:gap-6"
                >
                  <span className="font-display text-xl leading-tight text-cream sm:text-2xl">
                    {association.name}
                  </span>
                  <span className="text-sm leading-relaxed text-cream/80 sm:text-right">
                    {association.full_name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="bg-paper pb-14 pt-2 sm:pb-18">
        <div className="container-editorial">
          <div className="rounded-[2rem] bg-sun px-6 py-11 text-ink sm:px-10 sm:py-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h2 className="max-w-xl font-display text-[2.1rem] leading-[1.05] sm:text-[2.6rem]">
                  Mari bertumbuh dan berkarya bersama.
                </h2>
                <p className="mt-4 max-w-lg text-[15px] font-medium leading-relaxed text-ink/80 sm:text-base">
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
        </div>
      </section>
    </>
  );
}
