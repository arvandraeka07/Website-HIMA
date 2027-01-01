import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ActivityStatusBadge } from "@/components/ui/Badge";
import { getPublishedPrograms } from "@/lib/queries/public";
import { formatDateRange } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Program Kerja",
  description:
    "Program kerja HIMA ITB AAS Indonesia Tahun 2027: Bazar, Open Recruitment (OPREC), Pemilu, serta LDKM & Makrab.",
};

export const revalidate = 60;

const CARD_TONES = ["bg-forest-soft", "bg-sun-soft", "bg-clay-soft", "bg-cream-deep"];

export default async function ProgramKerjaPage() {
  const programs = await getPublishedPrograms();

  return (
    <>
      <PageHeader
        eyebrow="Program Kerja"
        title={
          <>
            Rencana kerja <em className="highlight">2027.</em>
          </>
        }
        description="Program kerja Himpunan Mahasiswa ITB AAS Indonesia Tahun 2027 sebagaimana tercantum dalam lampiran Program Kerja AD/ART HIMA 2027."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {programs.length === 0 ? (
            <EmptyState
              title="Program kerja belum dipublikasikan."
              description="Program kerja yang telah dipublikasikan oleh pengurus akan tampil di halaman ini."
            />
          ) : (
            <ol className="space-y-5">
              {programs.map((program, index) => (
                <li key={program.id}>
                  <Reveal delay={Math.min(index, 4) * 0.06}>
                    <article
                      className={`card-pop group grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-start sm:gap-7 sm:p-7 ${CARD_TONES[index % CARD_TONES.length]}`}
                    >
                      <span className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-full border-2 border-ink/15 bg-forest font-display text-xl text-cream transition-transform duration-300 group-hover:rotate-0">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <h2 className="font-display text-[1.9rem] leading-[1.04] text-ink transition-colors group-hover:text-forest sm:text-4xl">
                            {program.title}
                          </h2>
                          <ActivityStatusBadge status={program.program_status} />
                        </div>
                        {program.description ? (
                          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft/80 sm:text-[15px]">
                            {program.description}
                          </p>
                        ) : null}
                        <div className="mt-5 flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-paper px-3.5 py-1.5 text-xs font-bold text-ink">
                            {program.schedule_label ?? "Jadwal menyusul"}
                          </span>
                          {program.start_date ? (
                            <span className="text-sm font-medium text-muted">
                              {formatDateRange(program.start_date, program.end_date)}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-12 flex flex-col gap-6 rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/70 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="inline-flex rounded-full border-2 border-ink/10 bg-paper px-3 py-1 text-xs font-bold text-forest">
                Sumber resmi
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft/80">
                Daftar program kerja di atas mengacu pada lampiran Program Kerja AD/ART HIMA 2027.
                Perubahan jadwal dan detail pelaksanaan diumumkan melalui kanal resmi HIMA.
              </p>
            </div>
            <Link href="/dokumen" className="btn-pop shrink-0">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Lihat AD/ART
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
