import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { AlbumCard, NewsCard } from "@/components/public/cards";
import { PolaroidStack } from "@/components/public/PolaroidStack";
import { SITE } from "@/lib/constants";
import { HMP_LOGOS, ORGANIZATION_FUNCTIONS } from "@/lib/verified-data";
import {
  getLatestNews,
  getPublicAlbums,
  getPublicAssociations,
  getPublishedPrograms,
} from "@/lib/queries/public";
import { cn } from "@/lib/utils";

export const revalidate = 60;

const STICKER_TONES = [
  "bg-paper text-ink",
  "bg-sun text-ink",
  "bg-forest-soft text-ink",
  "bg-paper text-ink",
  "bg-sun text-ink",
];
const STICKER_TILTS = ["-1.5deg", "1.25deg", "-1deg", "1.5deg", "-1.25deg"];

export default async function HomePage() {
  const [programs, latestNews, associations, albums] = await Promise.all([
    getPublishedPrograms(),
    getLatestNews(3),
    getPublicAssociations(),
    getPublicAlbums(),
  ]);

  const previewAlbums = albums.slice(0, 3);
  const groupedPrograms = programs.reduce<Array<{ label: string; titles: string[] }>>(
    (groups, program) => {
      const label = program.schedule_label ?? "Jadwal menyusul";
      const existing = groups.find((group) => group.label === label);
      if (existing) existing.titles.push(program.title);
      else groups.push({ label, titles: [program.title] });
      return groups;
    },
    [],
  );

  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="border-b border-forest/10">
        <div className="container-editorial grid gap-10 pb-12 pt-8 sm:pt-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-16 lg:pt-14">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-mist px-3.5 py-1.5 text-xs font-bold text-forest">
              Himpunan Mahasiswa · ITB AAS Indonesia
            </p>
            <h1 className="mt-5 font-display text-[2.35rem] leading-[1.02] tracking-[-0.035em] text-ink sm:text-[3.6rem] sm:leading-[0.98] lg:text-[4.35rem] lg:leading-[0.96]">
              Belajar di kelas, bertumbuh di organisasi.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {SITE.heroDescription}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/program-kerja" className="btn-pop">
                Lihat agenda 2027
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/tentang" className="btn-soft">
                Kenali HIMA
              </Link>
            </div>
            <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-muted">
              <span>Didirikan {SITE.founded}</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-forest/40" />
              <span>Kartasura, Sukoharjo</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-forest/40" />
              <span>{SITE.instagramHandle}</span>
            </p>
          </div>

          <div className="lg:col-span-5">
            <PolaroidStack />
          </div>
        </div>
      </section>

      {/* ============================== TENTANG ============================== */}
      <section className="py-14 sm:py-20">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SectionHeading
              title="Ruang tumbuh, ruang berkarya."
              description="HIMA adalah organisasi tingkat jurusan yang bekerja sama dengan BEM dan bertujuan membentuk mahasiswa dengan kepribadian serta pola pikir yang sesuai disiplin ilmu."
            />
            <Link href="/tentang" prefetch={false} className="btn-pop mt-7">
              Selengkapnya tentang HIMA
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="card-flat bg-forest-soft/70 p-6 sm:p-7">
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
      <section className="border-y border-forest/10 bg-sun-soft/50 py-14 sm:py-20">
        <div className="container-editorial">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              title="Delapan agenda, satu arah."
              description="Program kerja HIMA Tahun 2027 sebagaimana tercantum dalam lampiran AD/ART HIMA 2027, ditambah agenda HMP."
            />
            <Link href="/program-kerja" prefetch={false} className="btn-soft shrink-0 self-start sm:self-auto">
              Semua program kerja
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {groupedPrograms.length > 0 ? (
            <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
              {groupedPrograms.map((group) => (
                <li key={group.label} className="relative border-t-2 border-forest/25 pt-6">
                  <span
                    className="absolute -top-[7px] left-0 h-3 w-3 rounded-full border-2 border-forest bg-sun"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-forest">{group.label}</p>
                  <ul className="mt-3 space-y-2">
                    {group.titles.map((title) => (
                      <li
                        key={title}
                        className="font-display text-[1.45rem] leading-[1.12] text-ink"
                      >
                        {title}
                      </li>
                    ))}
                  </ul>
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
      <section className="py-14 sm:py-20">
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
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestNews.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-9"
              title="Mading masih kosong. Kabar pertama segera ditempel."
              description="Sementara itu, intip keseruan HIMA lewat Instagram resmi kami."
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
      <section className="border-y border-forest/10 bg-sun-soft/50 py-14 sm:py-20">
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
              title="Fotonya lagi dikumpulin. Intip Instagram dulu, yuk."
              description="Dokumentasi kegiatan segera hadir di sini."
              action={
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pop"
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
      <section className="py-14 sm:py-20">
        <div className="container-editorial">
          <div className="on-dark rounded-2xl bg-forest-deep px-6 py-11 text-cream sm:px-10 sm:py-12">
            <SectionHeading
              tone="dark"
              title="Enam himpunan, satu ekosistem."
              description="HIMA ITB AAS Indonesia bersama enam Himpunan Mahasiswa Program Studi (HMP) bergerak dalam ekosistem kemahasiswaan Institut Teknologi Bisnis AAS Indonesia."
            />

            <ul className="mt-10 flex flex-wrap gap-x-4 gap-y-5 sm:gap-x-5">
              {associations.map((association, index) => {
                const logo = association.logo_url ?? HMP_LOGOS[association.slug];
                return (
                  <li
                    key={association.id}
                    style={
                      {
                        "--tilt": STICKER_TILTS[index % STICKER_TILTS.length],
                      } as CSSProperties
                    }
                    className={cn(
                      "sticker flex min-h-[176px] w-[calc(50%-0.5rem)] flex-col rounded-xl border-2 border-ink p-3 shadow-[3px_4px_0_0_rgba(0,0,0,0.4)] sm:w-auto sm:min-w-[178px] sm:flex-1",
                      STICKER_TONES[index % STICKER_TONES.length],
                    )}
                  >
                    {logo ? (
                      <span className="flex h-24 w-full shrink-0 items-center justify-center rounded-lg bg-white p-2.5">
                        <Image
                          src={logo}
                          alt={`Logo ${association.name}`}
                          width={160}
                          height={160}
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : null}
                    <span className="mt-3 font-display text-[1.15rem] leading-[1.08] text-ink sm:text-[1.25rem]">
                      {association.name}
                    </span>
                    <span className="mt-auto block pt-1.5 text-[11px] font-semibold leading-snug text-ink/75">
                      {association.full_name.replace(/^Himpunan Mahasiswa Program Studi\s*/i, "")}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ============================== CTA ============================== */}
      <section className="pb-14 pt-0 sm:pb-18">
        <div className="container-editorial">
          <div className="rounded-2xl border-2 border-ink bg-sun px-6 py-10 text-ink shadow-[5px_6px_0_0_var(--color-ink)] sm:px-10 sm:py-11">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h2 className="max-w-xl font-display text-[2.1rem] leading-[1.05] sm:text-[2.6rem]">
                  Ada aspirasi atau mau ngobrol?
                </h2>
                <p className="mt-4 max-w-lg text-[15px] font-medium leading-relaxed text-ink/80 sm:text-base">
                  Titipkan lewat Kotak aspirasi, atau ikuti perjalanan organisasi lewat kanal resmi
                  HIMA ITB AAS Indonesia.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link href="/kontak" prefetch={false} className="btn-pop">
                  Kotak aspirasi
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-cream"
                >
                  {SITE.instagramHandle}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
