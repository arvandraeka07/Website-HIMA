import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StarDoodle } from "@/components/ui/Doodles";
import { SITE } from "@/lib/constants";
import {
  ASSOCIATIONS,
  LOGO_MEANING,
  ORGANIZATION_BASIS,
  ORGANIZATION_FUNCTIONS,
  ORGANIZATION_GOALS,
} from "@/lib/verified-data";

export const metadata: Metadata = {
  title: "Tentang HIMA",
  description:
    "Sejarah, identitas, fungsi, tujuan, makna lambang, dan ekosistem Himpunan Mahasiswa ITB AAS Indonesia berdasarkan AD/ART HIMA 2027.",
};

const IDENTITY = [
  { label: "Nama", value: "Himpunan Mahasiswa (HIMA) ITB AAS Indonesia" },
  { label: "Didirikan dan disahkan", value: "18 Oktober 2020" },
  { label: "Kedudukan", value: SITE.address },
  { label: "Dasar", value: ORGANIZATION_BASIS.join(" ") },
  { label: "Azas", value: "Pancasila dan UUD 1945." },
  {
    label: "Sifat",
    value:
      "Demokrasi berpihak pada kepentingan mahasiswa Institut Teknologi Bisnis AAS Indonesia dengan acuan visi dan misi kampus.",
  },
  { label: "Visi & Misi", value: "Mengacu pada visi dan misi kampus Institut Teknologi Bisnis AAS Indonesia." },
  { label: "Periode kepengurusan", value: "1 tahun." },
];

export default function TentangPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tentang"
        title={
          <>
            Mengenal <em className="highlight">HIMA.</em>
          </>
        }
        description="Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia — wadah pemberdayaan, pengembangan keilmuan, serta penyaluran aspirasi mahasiswa."
      />

      {/* Identitas & pengantar */}
      <section className="bg-paper py-16 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <Reveal>
              <SectionHeading
                index="01"
                eyebrow="Identitas Organisasi"
                title={
                  <>
                    Organisasi tingkat jurusan yang <em className="highlight">bertumbuh.</em>
                  </>
                }
              />
              <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink-soft/85 sm:text-base">
                <p>
                  HIMA bekerja sama dengan BEM dan merupakan organisasi tingkat jurusan yang bertujuan
                  membentuk mahasiswa memiliki kepribadian dan pola pikir yang sesuai disiplin ilmu.
                </p>
                <p>
                  HIMA didirikan dan disahkan pada <strong className="font-bold text-ink">18 Oktober 2020</strong>{" "}
                  sampai waktu yang tidak ditentukan. Anggotanya adalah seluruh mahasiswa aktif Institut
                  Teknologi Bisnis AAS Indonesia yang telah terpilih dan disahkan melalui proses
                  pelantikan.
                </p>
              </div>
              <Link href="/dokumen" className="btn-pop mt-7">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Baca AD/ART HIMA 2027
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <div className="rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/60 p-3 sm:p-4">
                <dl className="space-y-2">
                  {IDENTITY.map((item) => (
                    <div
                      key={item.label}
                      className="grid gap-1 rounded-2xl border-2 border-ink/8 bg-paper px-4 py-3 sm:grid-cols-[10.5rem_1fr] sm:gap-5"
                    >
                      <dt className="pt-0.5 text-xs font-bold text-forest">{item.label}</dt>
                      <dd className="text-sm leading-relaxed text-ink sm:text-[15px]">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className="mt-4 px-1 text-xs leading-relaxed text-muted">
                Sumber: Anggaran Dasar dan Anggaran Rumah Tangga HIMA ITB AAS Indonesia Tahun 2027.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Fungsi & Tujuan */}
      <section className="bg-forest-soft/70 py-16 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <Reveal>
              <SectionHeading
                index="02"
                eyebrow="Fungsi"
                title={
                  <>
                    Lima fungsi <em className="highlight">HIMA.</em>
                  </>
                }
                description="Sebagaimana diamanatkan Pasal 9 Anggaran Dasar HIMA."
              />
            </Reveal>
            <ol className="mt-8 space-y-3">
              {ORGANIZATION_FUNCTIONS.map((fungsi, index) => (
                <Reveal key={fungsi} delay={index * 0.05}>
                  <li className="flex items-start gap-4 rounded-2xl border-2 border-ink/8 bg-paper px-4 py-3.5 shadow-[3px_4px_0_0_rgba(58,90,64,0.1)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest font-display text-sm text-cream">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="pt-0.5 text-[15px] font-medium leading-relaxed text-ink">{fungsi}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          <div>
            <Reveal delay={0.1}>
              <SectionHeading
                index="03"
                eyebrow="Tujuan"
                title={
                  <>
                    Enam tujuan <em className="highlight">organisasi.</em>
                  </>
                }
                description="Sebagaimana diamanatkan Pasal 8 Anggaran Dasar HIMA."
              />
            </Reveal>
            <ol className="mt-8 space-y-3">
              {ORGANIZATION_GOALS.map((tujuan, index) => (
                <Reveal key={tujuan} delay={index * 0.05}>
                  <li className="flex items-start gap-4 rounded-2xl border-2 border-ink/8 bg-paper px-4 py-3.5 shadow-[3px_4px_0_0_rgba(58,90,64,0.1)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sun font-display text-sm text-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="pt-0.5 text-[15px] leading-relaxed text-ink">{tujuan}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Makna lambang */}
      <section className="bg-paper py-16 sm:py-24">
        <div className="container-editorial">
          <Reveal>
            <SectionHeading
              index="04"
              eyebrow="Lambang"
              title={
                <>
                  Makna di balik <em className="highlight">lambang.</em>
                </>
              }
              description="Setiap unsur lambang HIMA memiliki makna yang diatur dalam Pasal 6 Anggaran Rumah Tangga HIMA."
            />
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className="lg:col-span-4" y={28}>
              <div className="relative mx-auto max-w-sm lg:sticky lg:top-28">
                <div className="tape left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 rotate-2 rounded-sm" aria-hidden="true" />
                <div className="on-dark relative -rotate-1 overflow-hidden rounded-[2rem] border-2 border-ink/15 bg-forest p-8 shadow-[7px_9px_0_0_rgba(58,90,64,0.25)] sm:p-10">
                  <div className="hero-grid absolute inset-0 opacity-50" aria-hidden="true" />
                  <StarDoodle className="absolute right-5 top-5 h-7 w-7 rotate-12 text-sun" />
                  <div className="relative flex flex-col items-center py-4">
                    <div className="flex h-56 w-56 items-center justify-center rounded-[1.75rem] border-2 border-cream/15 bg-paper sm:h-60 sm:w-60">
                      <Image
                        src="/images/logo-hima.png"
                        alt={`Lambang resmi ${SITE.name}`}
                        width={384}
                        height={384}
                        className="h-44 w-44 object-contain sm:h-48 sm:w-48"
                      />
                    </div>
                    <p className="mt-6 rounded-full bg-cream/10 px-4 py-1.5 text-center text-xs font-semibold text-cream/85">
                      Lambang Resmi {SITE.shortName}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-8">
              <Reveal delay={0.1}>
                <ul className="space-y-3">
                  {LOGO_MEANING.map((item, index) => (
                    <li
                      key={item.element}
                      className="grid gap-2 rounded-2xl border-2 border-ink/8 bg-paper px-4 py-4 transition-colors hover:border-forest/25 hover:bg-forest-soft/40 sm:grid-cols-[2.5rem_12rem_1fr] sm:gap-5 sm:px-5"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-soft font-display text-sm text-forest">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-display text-xl leading-tight text-ink">{item.element}</h3>
                      <p className="text-sm leading-relaxed text-muted">{item.meaning}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Ekosistem HMP */}
      <section className="on-dark relative overflow-hidden bg-forest-deep py-16 text-cream sm:py-20">
        <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-editorial relative z-10">
          <Reveal>
            <SectionHeading
              index="05"
              eyebrow="Ekosistem"
              tone="dark"
              title={
                <>
                  Himpunan Mahasiswa <em className="highlight">Program Studi.</em>
                </>
              }
              description="HIMA ITB AAS Indonesia menaungi lima Himpunan Mahasiswa Program Studi sebagaimana tercantum dalam Pasal 11 Anggaran Rumah Tangga HIMA."
            />
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ASSOCIATIONS.map((association, index) => (
              <Reveal key={association.slug} delay={index * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-[1.5rem] border-2 border-cream/12 bg-white/[0.05] p-6 transition-colors hover:border-sun/45 hover:bg-white/[0.08]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun font-display text-sm text-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="rounded-full border-2 border-cream/15 px-2.5 py-0.5 text-[11px] font-semibold text-cream/75">
                      HMP
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl leading-tight text-cream">{association.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{association.full_name}</p>
                  <p className="mt-auto pt-6 text-xs font-semibold text-sun">{association.program}</p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.3} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-[1.5rem] border-2 border-ink/15 bg-sun p-6 text-ink shadow-[4px_5px_0_0_rgba(0,0,0,0.25)]">
                <p className="font-display text-2xl leading-tight text-ink">
                  Ingin tahu program kerja HIMA?
                </p>
                <Link
                  href="/program-kerja"
                  className="group mt-8 inline-flex items-center gap-2 text-sm font-bold text-forest"
                >
                  Lihat program kerja 2027
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-cream transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
