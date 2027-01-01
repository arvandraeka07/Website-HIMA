import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublicStructure } from "@/lib/queries/public";
import { getInitials } from "@/lib/utils";
import { SITE } from "@/lib/constants";
import type { PublicStructure } from "@/types/content";

export const metadata: Metadata = {
  title: "Struktur Organisasi",
  description:
    "Struktur kepengurusan Himpunan Mahasiswa ITB AAS Indonesia periode 2027 berdasarkan AD/ART HIMA 2027.",
};

export const revalidate = 60;

type StructureGroup = PublicStructure["groups"][number];
type StructurePosition = StructureGroup["positions"][number];

function AdvisorRow({ position }: { position: StructurePosition }) {
  const member = position.members[0];
  return (
    <li className="grid gap-1 py-3.5 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
      <span className="text-sm font-bold leading-snug text-ink">{position.title}</span>
      {member ? (
        <span className="flex items-center gap-3 text-left sm:justify-end">
          {member.photo_url ? (
            <Image
              src={member.photo_url}
              alt={`Foto ${member.full_name}`}
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full border border-ink/10 object-cover"
            />
          ) : null}
          <span className="text-sm font-semibold text-forest">{member.full_name}</span>
        </span>
      ) : (
        <span className="text-sm text-muted sm:text-right">Belum ada data pengurus</span>
      )}
    </li>
  );
}

function MemberCard({
  position,
  emphasis = false,
}: {
  position: StructurePosition;
  emphasis?: boolean;
}) {
  if (position.members.length === 0) {
    return (
      <article className="rounded-2xl border border-dashed border-ink/20 px-5 py-4 sm:px-6 sm:py-5">
        <h3 className="text-sm font-bold leading-snug text-ink-soft">{position.title}</h3>
        <p className="mt-1 text-sm text-muted">Data pengurus belum tersedia</p>
      </article>
    );
  }

  return (
    <article className="card-flat h-full p-5 sm:p-6">
      <h3 className="text-sm font-bold leading-snug text-forest">{position.title}</h3>
      <ul className="mt-4 space-y-4">
        {position.members.map((member) => (
          <li key={member.id} className="flex items-start gap-4">
            {member.photo_url ? (
              <Image
                src={member.photo_url}
                alt={`Foto ${member.full_name}`}
                width={emphasis ? 72 : 56}
                height={emphasis ? 72 : 56}
                className={`${emphasis ? "h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]" : "h-14 w-14"} shrink-0 rounded-2xl border border-ink/10 object-cover`}
              />
            ) : (
              <span
                className={`${emphasis ? "h-16 w-16 text-2xl sm:h-[4.5rem] sm:w-[4.5rem]" : "h-14 w-14 text-lg"} flex shrink-0 items-center justify-center rounded-2xl bg-sun font-display text-ink`}
                aria-hidden="true"
              >
                {getInitials(member.full_name)}
              </span>
            )}
            <div className="min-w-0">
              <p
                className={`font-display leading-[1.12] text-ink ${emphasis ? "text-2xl sm:text-[1.9rem]" : "text-[1.4rem]"}`}
              >
                {member.full_name}
              </p>
              {member.responsibility ? (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{member.responsibility}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

function GroupSection({ group }: { group: StructureGroup }) {
  if (group.title === "Pembina & Penasihat") {
    return (
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-[1.9rem] leading-tight text-ink sm:text-4xl">{group.title}</h2>
          <p className="text-sm text-muted">
            {group.positions.filter((p) => p.members.length > 0).length} dari {group.positions.length}{" "}
            jabatan terisi
          </p>
        </div>
        <ul className="card-flat mt-5 divide-y divide-forest/10 bg-forest-soft/50 px-5 sm:px-6">
          {group.positions.map((position) => (
            <AdvisorRow key={position.id} position={position} />
          ))}
        </ul>
      </div>
    );
  }

  const isLead = group.title === "Pimpinan";

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-[1.9rem] leading-tight text-ink sm:text-4xl">{group.title}</h2>
        <p className="text-sm text-muted">
          {group.positions.filter((p) => p.members.length > 0).length} dari {group.positions.length} jabatan
          terisi
        </p>
      </div>
      <div
        className={
          isLead
            ? "mx-auto mt-5 grid max-w-2xl gap-4 sm:grid-cols-2"
            : "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {group.positions.map((position) => (
          <MemberCard key={position.id} position={position} emphasis={isLead} />
        ))}
      </div>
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
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                Total {filledPositions} dari {totalPositions} jabatan telah terverifikasi untuk periode{" "}
                {structure.period_label}. Jabatan bergaris putus-putus menunggu data pengurus.
              </p>

              <div className="mt-9 space-y-12 sm:space-y-14">
                {structure.groups.map((group) => (
                  <GroupSection key={group.title} group={group} />
                ))}
              </div>
            </>
          )}

          <p className="mt-12 max-w-3xl border-t border-ink/10 pt-6 text-sm leading-relaxed text-muted">
            Struktur mengikuti Pasal 11 Anggaran Rumah Tangga HIMA 2027. Nama pengurus diambil dari AD/ART
            HIMA 2027 dan data yang telah dikonfirmasi pengurus; data yang belum tersedia tidak ditampilkan.
          </p>
        </div>
      </section>
    </>
  );
}
