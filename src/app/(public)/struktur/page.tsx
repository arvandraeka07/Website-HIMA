import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { LanyardCard } from "@/components/public/LanyardCards";
import { getPublicStructure } from "@/lib/queries/public";
import { SITE } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import type { PublicStructure } from "@/types/content";

export const metadata: Metadata = pageMetadata({
  title: "Struktur Organisasi",
  description:
    "Struktur kepengurusan Himpunan Mahasiswa ITB AAS Indonesia periode 2027 berdasarkan AD/ART HIMA 2027.",
  path: "/struktur",
});

export const revalidate = 60;

type StructureGroup = PublicStructure["groups"][number];
type StructurePosition = StructureGroup["positions"][number];

function AdvisorRow({ position }: { position: StructurePosition }) {
  const member = position.members[0];
  return (
    <li className="grid gap-1 py-3.5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
      <span className="text-sm font-bold leading-snug text-ink">{position.title}</span>
      {member ? (
        <span className="text-sm font-semibold text-forest sm:text-right">{member.full_name}</span>
      ) : (
        <span className="text-sm text-muted sm:text-right">Menunggu data</span>
      )}
    </li>
  );
}

function LanyardGroup({ group, periodLabel }: { group: StructureGroup; periodLabel: string }) {
  const isLead = group.title === "Pimpinan";
  const filled = group.positions.filter((position) => position.members.length > 0).length;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-[1.9rem] leading-tight text-ink sm:text-4xl">{group.title}</h2>
        <p className="text-sm text-muted">
          {filled} dari {group.positions.length} jabatan terisi
        </p>
      </div>
      <ul
        className={
          isLead
            ? "mx-auto mt-6 grid max-w-2xl gap-x-6 gap-y-8 sm:grid-cols-2"
            : "mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {group.positions.map((position) => (
          <li key={position.id}>
            <LanyardCard
              position={position}
              groupTitle={group.title}
              periodLabel={periodLabel}
              emphasis={isLead}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function StrukturPage() {
  const structure = await getPublicStructure();
  const totalPositions = structure.groups.reduce((sum, group) => sum + group.positions.length, 0);
  const filledPositions = structure.groups.reduce(
    (sum, group) => sum + group.positions.filter((p) => p.members.length > 0).length,
    0,
  );
  const advisorGroup = structure.groups.find((group) => group.title === "Pembina & Penasihat");
  const cardGroups = structure.groups.filter((group) => group.title !== "Pembina & Penasihat");

  return (
    <>
      <PageHeader
        eyebrow="Struktur"
        title="Struktur organisasi."
        description={`Susunan kepengurusan HIMA ITB AAS Indonesia periode ${structure.period_label} — dari Pembina dan Penasihat hingga divisi pelaksana.`}
      />

      <section className="bg-paper py-14 sm:py-18">
        <div className="container-editorial">
          {structure.groups.length === 0 ? (
            <EmptyState
              title="Struktur organisasi belum tersedia."
              description="Data kepengurusan akan segera ditampilkan setelah diisi oleh pengurus. Sementara itu, ikuti kabar terbaru HIMA melalui Instagram resmi."
              action={
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pop"
                >
                  {SITE.instagramHandle}
                </a>
              }
            />
          ) : (
            <>
              <div className="flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-2xl text-sm leading-relaxed text-muted">
                  Total {filledPositions} dari {totalPositions} jabatan telah terverifikasi untuk periode{" "}
                  {structure.period_label}. Jabatan yang belum terisi ditandai garis putus-putus.
                </p>
                <p className="shrink-0 text-sm font-semibold text-forest">
                  Klik kartu untuk membalik.
                </p>
              </div>

              {advisorGroup ? (
                <div className="mt-9">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="font-display text-[1.9rem] leading-tight text-ink sm:text-4xl">
                      {advisorGroup.title}
                    </h2>
                    <p className="text-sm text-muted">
                      {advisorGroup.positions.filter((p) => p.members.length > 0).length} dari{" "}
                      {advisorGroup.positions.length} jabatan terisi
                    </p>
                  </div>
                  <ul className="card-flat mt-4 divide-y divide-line bg-mist px-5 sm:px-6">
                    {advisorGroup.positions.map((position) => (
                      <AdvisorRow key={position.id} position={position} />
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-12 space-y-12 sm:space-y-16">
                {cardGroups.map((group) => (
                  <LanyardGroup
                    key={group.title}
                    group={group}
                    periodLabel={structure.period_label}
                  />
                ))}
              </div>
            </>
          )}

          <p className="mt-12 max-w-3xl border-t border-line pt-6 text-sm leading-relaxed text-muted">
            Struktur mengikuti Pasal 11 Anggaran Rumah Tangga HIMA 2027. Nama pengurus diambil dari AD/ART
            HIMA 2027 dan data yang telah dikonfirmasi pengurus; data yang belum tersedia tidak ditampilkan.
            NIM pengurus tidak dipublikasikan.
          </p>
        </div>
      </section>
    </>
  );
}
