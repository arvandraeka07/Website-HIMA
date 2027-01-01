import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublicStructure } from "@/lib/queries/public";
import { getInitials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Struktur Organisasi",
  description:
    "Struktur kepengurusan Himpunan Mahasiswa ITB AAS Indonesia periode 2027 berdasarkan AD/ART HIMA 2027.",
};

export const revalidate = 60;

export default async function StrukturPage() {
  const structure = await getPublicStructure();

  return (
    <>
      <PageHeader
        eyebrow="Struktur"
        title={
          <>
            Struktur <em className="highlight">organisasi.</em>
          </>
        }
        description={`Susunan kepengurusan HIMA ITB AAS Indonesia periode ${structure.period_label} — dari Pembina dan Penasihat hingga divisi pelaksana.`}
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {structure.groups.length === 0 ? (
            <EmptyState
              title="Struktur organisasi belum tersedia."
              description="Data kepengurusan akan segera ditampilkan setelah diisi oleh pengurus. Sementara itu, ikuti kabar terbaru HIMA melalui Instagram @hima_itbaas."
            />
          ) : (
            <div className="space-y-14 sm:space-y-18">
              {structure.groups.map((group, groupIndex) => (
                <div key={group.title}>
                  <Reveal>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="flex items-center gap-2.5 text-xs font-semibold text-forest">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sun font-display text-sm text-ink">
                            {String(groupIndex + 1).padStart(2, "0")}
                          </span>
                          Periode {structure.period_label}
                        </p>
                        <h2 className="mt-3 font-display text-4xl leading-[1.04] text-ink sm:text-5xl">
                          {group.title}
                        </h2>
                      </div>
                      <p className="rounded-full border-2 border-ink/10 bg-forest-soft px-3.5 py-1.5 text-xs font-bold text-forest">
                        {group.positions.length} jabatan
                      </p>
                    </div>
                  </Reveal>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {group.positions.map((position, positionIndex) => (
                      <Reveal key={position.id} delay={Math.min(positionIndex, 5) * 0.05} className="h-full">
                        <article className="card-pop flex h-full flex-col p-5 sm:p-6">
                          <h3 className="inline-flex w-fit rounded-full border-2 border-ink/10 bg-forest-soft px-3.5 py-1.5 text-xs font-bold leading-snug text-forest">
                            {position.title}
                          </h3>

                          {position.members.length > 0 ? (
                            <ul className="mt-4 space-y-4">
                              {position.members.map((member) => (
                                <li key={member.id} className="flex items-start gap-3.5">
                                  {member.photo_url ? (
                                    <Image
                                      src={member.photo_url}
                                      alt={`Foto ${member.full_name}`}
                                      width={56}
                                      height={56}
                                      className="h-14 w-14 shrink-0 rounded-2xl border-2 border-ink/10 object-cover"
                                    />
                                  ) : (
                                    <span
                                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/10 bg-sun font-display text-lg text-ink"
                                      aria-hidden="true"
                                    >
                                      {getInitials(member.full_name)}
                                    </span>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-display text-[1.4rem] leading-[1.1] text-ink">
                                      {member.full_name}
                                    </p>
                                    {member.nim ? (
                                      <p className="mt-1 text-xs font-semibold text-muted">
                                        NIM. {member.nim}
                                      </p>
                                    ) : null}
                                    {member.responsibility ? (
                                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                        {member.responsibility}
                                      </p>
                                    ) : null}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-4 flex items-center gap-2 text-sm italic text-muted/80">
                              <span className="h-px w-5 bg-line" aria-hidden="true" />
                              Belum ada data pengurus
                            </p>
                          )}
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-14 rounded-[1.75rem] border-2 border-sun/70 bg-sun-soft p-6 sm:p-8">
            <p className="inline-flex rounded-full border-2 border-ink/10 bg-sun px-3 py-1 text-xs font-bold text-ink">
              Catatan
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft/85">
              Struktur organisasi mengikuti Pasal 11 Anggaran Rumah Tangga HIMA 2027. Nama pengurus yang
              tercantum berasal dari dokumen AD/ART HIMA 2027 dan data yang telah dikonfirmasi oleh
              pengurus. Data yang belum tersedia tidak ditampilkan untuk menghindari informasi yang keliru.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
