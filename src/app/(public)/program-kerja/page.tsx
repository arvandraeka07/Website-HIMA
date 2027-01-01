import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ActivityStatusBadge } from "@/components/ui/Badge";
import { getPublishedPrograms, type PublicProgram } from "@/lib/queries/public";
import { formatDateRange } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Program Kerja",
  description:
    "Program kerja HIMA ITB AAS Indonesia Tahun 2027: Bazar, Open Recruitment (OPREC), Pemilu, serta LDKM & Makrab.",
};

export const revalidate = 60;

function groupBySchedule(programs: PublicProgram[]) {
  const groups: { label: string; items: PublicProgram[] }[] = [];
  for (const program of programs) {
    const label = program.schedule_label ?? "Jadwal menyusul";
    const existing = groups.find((group) => group.label === label);
    if (existing) existing.items.push(program);
    else groups.push({ label, items: [program] });
  }
  return groups;
}

export default async function ProgramKerjaPage() {
  const programs = await getPublishedPrograms();
  const timeline = groupBySchedule(programs);
  const statuses = Array.from(new Set(programs.map((program) => program.program_status)));

  return (
    <>
      <PageHeader
        eyebrow="Program Kerja"
        title="Rencana kerja 2027."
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
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
                <span className="font-semibold text-ink">Status program:</span>
                {statuses.map((status) => (
                  <ActivityStatusBadge key={status} status={status} />
                ))}
              </div>

              <ol className="mt-10 space-y-10 border-l-2 border-forest/15 pl-6 sm:pl-8">
                {timeline.map((group) => (
                  <li key={group.label} className="relative">
                    <span
                      className="absolute -left-6 top-1.5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-forest bg-sun sm:-left-8"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-2xl leading-none text-forest sm:text-[1.75rem]">
                      {group.label}
                    </h2>
                    <ul className="mt-5 space-y-4">
                      {group.items.map((program) => (
                        <li key={program.id} className="card-flat px-5 py-5 sm:px-7 sm:py-6">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
                            <h3 className="font-display text-[1.6rem] leading-tight text-ink sm:text-[1.9rem]">
                              {program.title}
                            </h3>
                            {program.start_date ? (
                              <span className="text-sm font-medium text-muted">
                                {formatDateRange(program.start_date, program.end_date)}
                              </span>
                            ) : null}
                          </div>
                          {program.description ? (
                            <p className="mt-3 max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                              {program.description}
                            </p>
                          ) : (
                            <p className="mt-2 text-sm leading-relaxed text-muted">
                              Tujuan, sasaran, dan penanggung jawab program akan diumumkan pengurus.
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </>
          )}

          <div className="mt-12 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              Sumber: lampiran Program Kerja AD/ART HIMA 2027. Perubahan jadwal diumumkan melalui kanal
              resmi HIMA.
            </p>
            <Link href="/dokumen" className="btn-soft shrink-0 self-start sm:self-auto">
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
