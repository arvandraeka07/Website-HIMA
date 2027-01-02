import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgramTimeline } from "@/components/public/ProgramTimeline";
import { getPublishedPrograms } from "@/lib/queries/public";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Program Kerja",
  description:
    "Program kerja HIMA ITB AAS Indonesia Tahun 2027: Webinar FEB, Baksos, E-Sport HIMATIKA, Bazar, Open Recruitment (OPREC), Pemilu, Seminar Ekonomi Syariah, serta LDKM & Makrab.",
  path: "/program-kerja",
});

export const revalidate = 60;

export default async function ProgramKerjaPage() {
  const programs = await getPublishedPrograms();

  return (
    <>
      <PageHeader
        eyebrow="Program Kerja"
        title="Rencana kerja 2027."
        description="Program kerja Himpunan Mahasiswa ITB AAS Indonesia Tahun 2027 sebagaimana tercantum dalam lampiran Program Kerja AD/ART HIMA 2027."
      />

      <section className="py-14 sm:py-20">
        <div className="container-editorial">
          {programs.length === 0 ? (
            <EmptyState
              title="Program kerja belum dipublikasikan."
              description="Program kerja yang telah dipublikasikan oleh pengurus akan tampil di halaman ini."
            />
          ) : (
            <ProgramTimeline programs={programs} />
          )}

          <div className="mt-12 border-t border-line pt-6">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              Sumber: lampiran Program Kerja AD/ART HIMA 2027. Perubahan jadwal diumumkan melalui kanal
              resmi HIMA.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
