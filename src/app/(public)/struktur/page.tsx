import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { LanyardCard, type LanyardPosition } from "@/components/public/LanyardCards";
import { getPublicStructure } from "@/lib/queries/public";
import { SITE } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import { HMP_GROUP_NAME, HMP_LOGOS, VERIFIED_HMP } from "@/lib/verified-data";
import type { PublicStructure } from "@/types/content";

export const metadata: Metadata = pageMetadata({
  title: "Struktur Organisasi",
  description:
    "Struktur kepengurusan HIMA ITB AAS Indonesia periode 2026/2027 dan pengurus Himpunan Mahasiswa Program Studi (HMP).",
  path: "/struktur",
});

export const revalidate = 60;

type StructureGroup = PublicStructure["groups"][number];
type StructurePosition = StructureGroup["positions"][number];

const HMP_FULL_NAMES = new Map(VERIFIED_HMP.map((hmp) => [hmp.code, hmp.full_name]));
const HMP_LOGOS_BY_CODE = new Map(VERIFIED_HMP.map((hmp) => [hmp.code, HMP_LOGOS[hmp.slug]]));

function AdvisorRow({ position }: { position: StructurePosition }) {
  const names = position.members.map((member) => member.full_name).join(", ");
  return (
    <li className="grid gap-1 py-3.5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
      <span className="text-sm font-bold leading-snug text-ink">{position.title}</span>
      {names ? (
        <span className="text-sm font-semibold text-forest sm:text-right">{names}</span>
      ) : (
        <span className="text-sm text-muted sm:text-right">Menunggu data</span>
      )}
    </li>
  );
}

function toLanyardPosition(position: StructurePosition): LanyardPosition {
  return {
    id: position.id,
    title: position.title,
    members: position.members.map((member) => ({
      id: member.id,
      full_name: member.full_name,
      photo_url: member.photo_url,
      responsibility: member.responsibility,
    })),
  };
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
              position={toLanyardPosition(position)}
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

function HmpCard({ position }: { position: StructurePosition }) {
  const fullName = HMP_FULL_NAMES.get(position.title);
  const logo = HMP_LOGOS_BY_CODE.get(position.title);

  return (
    <li className="card-flat flex h-full flex-col bg-paper p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {logo ? (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line bg-white p-1.5">
              <Image
                src={logo}
                alt={`Logo ${position.title}`}
                width={48}
                height={48}
                className="h-full w-full object-contain"
              />
            </span>
          ) : null}
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-tight text-ink xl:text-2xl">{position.title}</h3>
            {fullName ? (
              <p className="mt-1 text-xs leading-relaxed text-muted">{fullName}</p>
            ) : null}
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-forest/20 bg-forest-soft px-2.5 py-1 text-[11px] font-bold text-forest">
          {position.members.length} pengurus
        </span>
      </div>

      <ol className="mt-4 space-y-2 border-t border-dashed border-line pt-4">
        {position.members.map((member) => {
          const isCoordinator =
            member.responsibility?.toLowerCase().includes("koordinator") ?? false;
          return (
            <li key={member.id} className="flex items-start gap-2 text-sm leading-snug">
              <span className="min-w-0">
                <span className="font-semibold text-ink">{member.full_name}</span>
                {isCoordinator ? (
                  <span className="ml-2 inline-block rounded-full bg-sun px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-ink">
                    Koordinator
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </li>
  );
}

function HmpSection({ group }: { group: StructureGroup }) {
  const totalMembers = group.positions.reduce(
    (sum, position) => sum + position.members.length,
    0,
  );

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-[1.9rem] leading-tight text-ink sm:text-4xl">
          {group.title}
        </h2>
        <p className="text-sm text-muted">
          {group.positions.length} HMP · {totalMembers} pengurus
        </p>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {group.positions.map((position) => (
          <HmpCard key={position.id} position={position} />
        ))}
      </ul>
    </div>
  );
}

export default async function StrukturPage() {
  const structure = await getPublicStructure();
  const hmpGroup = structure.groups.find((group) => group.title === HMP_GROUP_NAME);
  const coreGroups = structure.groups.filter((group) => group.title !== HMP_GROUP_NAME);
  const totalPositions = coreGroups.reduce((sum, group) => sum + group.positions.length, 0);
  const filledPositions = coreGroups.reduce(
    (sum, group) => sum + group.positions.filter((p) => p.members.length > 0).length,
    0,
  );
  const advisorGroup = coreGroups.find((group) => group.title === "Pembina & Penasihat");
  const cardGroups = coreGroups.filter((group) => group.title !== "Pembina & Penasihat");

  return (
    <>
      <PageHeader
        eyebrow="Struktur"
        title="Struktur organisasi."
        description={`Susunan kepengurusan HIMA ITB AAS Indonesia periode ${structure.period_label} dan pengurus Himpunan Mahasiswa Program Studi (HMP).`}
      />

      <section className="py-14 sm:py-18">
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
                  Total {filledPositions} dari {totalPositions} jabatan HIMA telah terverifikasi untuk
                  periode {structure.period_label}. Jabatan yang belum terisi ditandai garis
                  putus-putus.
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

              {hmpGroup ? (
                <div className="mt-12 sm:mt-16">
                  <HmpSection group={hmpGroup} />
                </div>
              ) : null}
            </>
          )}

          <p className="mt-12 max-w-3xl border-t border-line pt-6 text-sm leading-relaxed text-muted">
            Struktur HIMA mengikuti Pasal 11 Anggaran Rumah Tangga HIMA. Nama pengurus HIMA dan HMP
            mengacu pada Susunan Kepengurusan HIMA ITB AAS Indonesia Periode{" "}
            {structure.period_label}; data yang belum tersedia tidak ditampilkan. NIM pengurus tidak
            dipublikasikan.
          </p>
        </div>
      </section>
    </>
  );
}
