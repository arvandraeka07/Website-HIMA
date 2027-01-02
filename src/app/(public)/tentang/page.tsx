import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SITE } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import {
  ASSOCIATIONS,
  LOGO_MEANING,
  ORGANIZATION_BASIS,
  ORGANIZATION_FUNCTIONS,
  ORGANIZATION_GOALS,
} from "@/lib/verified-data";

export const metadata: Metadata = pageMetadata({
  title: "Tentang HIMA",
  description:
    "Sejarah, identitas, fungsi, tujuan, makna lambang, dan ekosistem Himpunan Mahasiswa ITB AAS Indonesia berdasarkan AD/ART HIMA 2027.",
  path: "/tentang",
});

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
        title="Mengenal HIMA."
        description="Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia — wadah pemberdayaan, pengembangan keilmuan, serta penyaluran aspirasi mahasiswa."
      />

      {/* Identitas & pengantar */}
      <section className="py-14 sm:py-18">
        <div className="container-editorial grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <SectionHeading title="Organisasi tingkat jurusan yang bertumbuh." />
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink-soft sm:text-base">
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
          </div>

          <div className="lg:col-span-6">
            <div className="card-flat bg-forest-soft/50 px-5 py-2 sm:px-7">
              <dl className="divide-y divide-forest/10">
                {IDENTITY.map((item) => (
                  <div
                    key={item.label}
                    className="grid gap-1 py-3.5 sm:grid-cols-[10.5rem_1fr] sm:gap-5"
                  >
                    <dt className="text-xs font-bold text-forest sm:pt-0.5">{item.label}</dt>
                    <dd className="text-sm leading-relaxed text-ink sm:text-[15px]">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-3 px-1 text-xs leading-relaxed text-muted">
              Sumber: AD/ART HIMA ITB AAS Indonesia Tahun 2027 dan Susunan Kepengurusan HIMA 2026/2027.
            </p>
          </div>
        </div>
      </section>

      {/* Fungsi & Tujuan */}
      <section className="border-y border-line bg-forest-soft/50 py-14 sm:py-18">
        <div className="container-editorial grid gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="card-flat p-6 sm:p-8">
            <SectionHeading
              title="Lima fungsi HIMA."
              description="Sebagaimana diamanatkan Pasal 9 Anggaran Dasar HIMA."
            />
            <ol className="mt-6 space-y-3 text-[15px] leading-relaxed text-ink">
              {ORGANIZATION_FUNCTIONS.map((fungsi, index) => (
                <li key={fungsi} className="flex gap-3">
                  <span className="nums w-5 shrink-0 font-semibold text-forest">{index + 1}.</span>
                  <p>{fungsi}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="card-flat p-6 sm:p-8">
            <SectionHeading
              title="Enam tujuan organisasi."
              description="Sebagaimana diamanatkan Pasal 8 Anggaran Dasar HIMA."
            />
            <ol className="mt-6 space-y-3 text-[15px] leading-relaxed text-ink">
              {ORGANIZATION_GOALS.map((tujuan, index) => (
                <li key={tujuan} className="flex gap-3">
                  <span className="nums w-5 shrink-0 font-semibold text-forest">{index + 1}.</span>
                  <p>{tujuan}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Makna lambang */}
      <section className="py-14 sm:py-18">
        <div className="container-editorial">
          <SectionHeading
            title="Makna di balik lambang."
            description="Setiap unsur lambang HIMA memiliki makna yang diatur dalam Pasal 6 Anggaran Rumah Tangga HIMA."
          />

          <div className="mt-9 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-sm lg:sticky lg:top-28">
                <div className="on-dark rounded-2xl border border-ink/15 bg-forest p-8 text-cream sm:p-10">
                  <div className="flex flex-col items-center">
                    <div className="flex h-56 w-56 items-center justify-center rounded-2xl bg-paper sm:h-60 sm:w-60">
                      <Image
                        src="/images/logo-hima.png"
                        alt={`Lambang resmi ${SITE.name}`}
                        width={384}
                        height={384}
                        className="h-44 w-44 object-contain sm:h-48 sm:w-48"
                      />
                    </div>
                    <p className="mt-6 text-center text-xs font-semibold text-cream/85">
                      Lambang Resmi {SITE.shortName}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ul className="divide-y divide-line border-y border-line">
                {LOGO_MEANING.map((item) => (
                  <li
                    key={item.element}
                    className="grid gap-1.5 px-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"
                  >
                    <h3 className="font-display text-xl leading-tight text-ink">{item.element}</h3>
                    <p className="text-sm leading-relaxed text-muted">{item.meaning}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Ekosistem HMP */}
      <section className="pb-16 sm:pb-20">
        <div className="container-editorial">
          <div className="on-dark rounded-2xl bg-forest-deep px-6 py-11 text-cream sm:px-10 sm:py-12">
            <SectionHeading
              tone="dark"
              title="Himpunan Mahasiswa Program Studi."
              description="HIMA ITB AAS Indonesia menaungi enam Himpunan Mahasiswa Program Studi sebagaimana tercantum dalam Pasal 11 Anggaran Rumah Tangga HIMA dan Susunan Kepengurusan HIMA 2026/2027."
            />
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ASSOCIATIONS.map((association) => (
                <div
                  key={association.slug}
                  className="flex h-full flex-col rounded-2xl border border-cream/15 bg-white/[0.04] p-6"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-paper p-2.5">
                    <Image
                      src={association.logo}
                      alt={`Logo ${association.name}`}
                      width={128}
                      height={128}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <h3 className="mt-5 font-display text-2xl leading-tight text-cream">
                    {association.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/80">{association.full_name}</p>
                  <p className="mt-auto pt-6 text-xs font-semibold text-sun">{association.program}</p>
                </div>
              ))}
              <div className="flex h-full flex-col justify-between rounded-2xl bg-sun p-6 text-ink sm:col-span-2 sm:flex-row sm:items-center sm:gap-6 lg:col-span-3">
                <p className="font-display text-2xl leading-tight text-ink">
                  Ingin tahu program kerja HIMA?
                </p>
                <Link
                  href="/program-kerja"
                  className="group mt-8 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-forest-deep sm:mt-0"
                >
                  Lihat program kerja 2027
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-cream transition-transform duration-200 group-hover:translate-x-1">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
