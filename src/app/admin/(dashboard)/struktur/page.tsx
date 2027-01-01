import type { Metadata } from "next";
import Link from "next/link";
import { Archive, Plus, RotateCcw, Trash2 } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can } from "@/lib/permissions";
import { STRUCTURE_GROUP_ORDER } from "@/lib/verified-data";
import { cn, formatDateRange, getInitials } from "@/lib/utils";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/FormParts";
import { MemberForm, PeriodForm, PositionForm } from "./StrukturForms";
import {
  activatePeriodAction,
  hardDeleteMemberAction,
  hardDeletePeriodAction,
  hardDeletePositionAction,
  restoreMemberAction,
  restorePeriodAction,
  restorePositionAction,
  softDeleteMemberAction,
  softDeletePeriodAction,
  softDeletePositionAction,
} from "./actions";

export const metadata: Metadata = { title: "Struktur Organisasi" };
export const dynamic = "force-dynamic";

interface PeriodRow {
  id: string;
  label: string;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
}

interface PositionRow {
  id: string;
  period_id: string;
  title: string;
  group_name: string;
  sort_order: number;
}

interface MemberRow {
  id: string;
  period_id: string;
  position_id: string;
  full_name: string;
  nim: string | null;
  photo_url: string | null;
  responsibility: string | null;
  sort_order: number;
}

const BTN_SMALL =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink";
const BTN_DANGER =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger";
const BTN_DANGER_SOFT =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-danger/30 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-white";

export default async function AdminStrukturPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string; arsip?: string }>;
}) {
  const profile = await requireRole(["super_admin", "admin"]);
  const sp = await searchParams;
  const showArchive = sp.arsip === "1";
  const isSuper = can.hardDelete(profile.role);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Struktur Organisasi" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  const [{ data: periodData }, { data: archivedPeriodData }] = await Promise.all([
    supabase
      .from("organization_periods")
      .select("id, label, start_date, end_date, is_active")
      .is("deleted_at", null)
      .order("label", { ascending: false }),
    supabase
      .from("organization_periods")
      .select("id, label, start_date, end_date, is_active")
      .not("deleted_at", "is", null)
      .order("label", { ascending: false }),
  ]);

  const periods = (periodData ?? []) as PeriodRow[];
  const archivedPeriods = (archivedPeriodData ?? []) as PeriodRow[];

  const selected =
    periods.find((period) => period.id === sp.periode) ??
    periods.find((period) => period.is_active) ??
    periods[0] ??
    null;

  let positions: PositionRow[] = [];
  let members: MemberRow[] = [];
  let archivedPositions: PositionRow[] = [];
  let archivedMembers: MemberRow[] = [];

  if (selected) {
    const [posRes, memRes] = await Promise.all([
      supabase
        .from("organization_positions")
        .select("id, period_id, title, group_name, sort_order")
        .eq("period_id", selected.id)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true })
        .order("title", { ascending: true }),
      supabase
        .from("organization_members")
        .select("id, period_id, position_id, full_name, nim, photo_url, responsibility, sort_order")
        .eq("period_id", selected.id)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true })
        .order("full_name", { ascending: true }),
    ]);
    positions = (posRes.data ?? []) as PositionRow[];
    members = (memRes.data ?? []) as MemberRow[];

    if (showArchive) {
      const [aposRes, amemRes] = await Promise.all([
        supabase
          .from("organization_positions")
          .select("id, period_id, title, group_name, sort_order")
          .eq("period_id", selected.id)
          .not("deleted_at", "is", null)
          .order("title", { ascending: true }),
        supabase
          .from("organization_members")
          .select("id, period_id, position_id, full_name, nim, photo_url, responsibility, sort_order")
          .eq("period_id", selected.id)
          .not("deleted_at", "is", null)
          .order("full_name", { ascending: true }),
      ]);
      archivedPositions = (aposRes.data ?? []) as PositionRow[];
      archivedMembers = (amemRes.data ?? []) as MemberRow[];
    }
  }

  const positionTitle = new Map<string, string>();
  for (const position of [...positions, ...archivedPositions]) {
    positionTitle.set(position.id, position.title);
  }

  const memberCount = new Map<string, number>();
  for (const member of members) {
    memberCount.set(member.position_id, (memberCount.get(member.position_id) ?? 0) + 1);
  }

  const positionOrder = new Map(positions.map((position, index) => [position.id, index]));
  const sortedMembers = [...members].sort(
    (a, b) =>
      (positionOrder.get(a.position_id) ?? 999) - (positionOrder.get(b.position_id) ?? 999) ||
      a.sort_order - b.sort_order ||
      a.full_name.localeCompare(b.full_name),
  );

  const groupOptions = Array.from(
    new Set([...STRUCTURE_GROUP_ORDER, ...positions.map((position) => position.group_name)]),
  );
  const positionOptions = positions.map((position) => ({ id: position.id, title: position.title }));
  const baseHref = selected ? `/admin/struktur?periode=${selected.id}` : "/admin/struktur";

  return (
    <>
      <AdminHeader
        eyebrow="Organisasi"
        title="Struktur Organisasi"
        description="Kelola periode kepengurusan, jabatan, dan data pengurus. Data yang tersimpan di sini tampil di halaman Struktur publik sesuai periode aktif."
      />

      {/* ================= Periode ================= */}
      <Panel className="mb-6">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl leading-none text-ink">Periode kepengurusan</h2>
            <p className="mt-1.5 text-sm text-muted">
              Pilih periode untuk mengelola jabatan dan anggota di bawahnya.
            </p>
          </div>
          <span className="eyebrow text-muted">
            {periods.length} periode aktif
          </span>
        </div>

        <ul className="divide-y divide-line">
          {periods.length === 0 ? (
            <li className="px-5 py-6 text-sm text-muted">
              Belum ada periode. Tambahkan periode pertama melalui formulir di bawah.
            </li>
          ) : null}
          {periods.map((period) => {
            const isSelected = selected?.id === period.id;
            return (
              <li key={period.id} className="px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/struktur?periode=${period.id}`}
                        className={cn(
                          "font-display text-2xl leading-none transition-colors hover:text-forest",
                          isSelected ? "text-ink" : "text-muted",
                        )}
                      >
                        {period.label}
                      </Link>
                      {period.is_active ? (
                        <span className="border border-success/25 bg-success-soft px-2 py-0.5 eyebrow text-success">
                          Aktif
                        </span>
                      ) : (
                        <span className="rounded-2xl border-2 border-ink/10 bg-mist px-2 py-0.5 eyebrow text-muted">
                          Tidak aktif
                        </span>
                      )}
                      {isSelected ? (
                        <span className="eyebrow text-forest">
                          Sedang dikelola
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-xs text-muted">
                      {period.start_date || period.end_date
                        ? formatDateRange(period.start_date, period.end_date)
                        : "Rentang tanggal belum diisi"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isSelected ? (
                      <Link href={`/admin/struktur?periode=${period.id}`} className={BTN_SMALL}>
                        Kelola
                      </Link>
                    ) : null}
                    {!period.is_active ? (
                      <>
                        <ConfirmButton
                          action={activatePeriodAction}
                          hiddenFields={{ id: period.id }}
                          label="Aktifkan"
                          confirmText={`Aktifkan periode “${period.label}” sebagai periode berjalan? Periode aktif saat ini akan dinonaktifkan.`}
                          className={BTN_SMALL}
                        />
                        <ConfirmButton
                          action={softDeletePeriodAction}
                          hiddenFields={{ id: period.id }}
                          label="Arsipkan"
                          confirmText={`Arsipkan periode “${period.label}”? Data jabatan dan anggota tetap tersimpan di arsip.`}
                          className={BTN_DANGER}
                          icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        />
                      </>
                    ) : null}
                  </div>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer eyebrow text-muted transition-colors hover:text-ink">
                    Edit periode {period.label}
                  </summary>
                  <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                    <PeriodForm
                      initial={{
                        id: period.id,
                        label: period.label,
                        start_date: period.start_date ?? "",
                        end_date: period.end_date ?? "",
                        is_active: period.is_active,
                      }}
                    />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>

        <div className="border-t-2 border-dashed border-line px-5 py-4">
          <details open={periods.length === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <Plus className="h-4 w-4 text-forest" aria-hidden="true" />
                Tambah periode baru
              </span>
              <span className="eyebrow text-muted">
                Formulir
              </span>
            </summary>
            <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
              <PeriodForm />
            </div>
          </details>
        </div>

        {archivedPeriods.length > 0 ? (
          <div className="border-t-2 border-dashed border-line px-5 py-4">
            <details>
              <summary className="cursor-pointer eyebrow text-muted transition-colors hover:text-ink">
                <Archive className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
                Periode terarsip ({archivedPeriods.length})
              </summary>
              <ul className="mt-4 divide-y divide-line border-y-2 border-line">
                {archivedPeriods.map((period) => (
                  <li key={period.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="text-sm text-muted">
                      {period.label}
                      {period.start_date || period.end_date
                        ? ` · ${formatDateRange(period.start_date, period.end_date)}`
                        : ""}
                    </span>
                    <span className="flex items-center gap-2">
                      <ConfirmButton
                        action={restorePeriodAction}
                        hiddenFields={{ id: period.id }}
                        label="Pulihkan"
                        confirmText={`Pulihkan periode “${period.label}” dari arsip?`}
                        className={BTN_SMALL}
                        icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                      />
                      {isSuper ? (
                        <ConfirmButton
                          action={hardDeletePeriodAction}
                          hiddenFields={{ id: period.id }}
                          label="Hapus permanen"
                          confirmText={`Hapus PERMANEN periode “${period.label}” beserta seluruh jabatan dan anggotanya? Tindakan ini tidak dapat dibatalkan.`}
                          className={BTN_DANGER_SOFT}
                          icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        />
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        ) : null}
      </Panel>

      {selected ? (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Mengelola periode <span className="font-semibold text-ink">{selected.label}</span>
            </p>
            <Link
              href={showArchive ? baseHref : `${baseHref}&arsip=1`}
              className={cn(
                "inline-flex items-center gap-1.5 border px-3 py-1.5 eyebrow transition-colors",
                showArchive
                  ? "rounded-full border-2 border-ink bg-forest text-cream"
                  : "rounded-full border-2 border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              {showArchive ? "Sembunyikan arsip" : "Tampilkan arsip"}
            </Link>
          </div>

          {/* ================= Jabatan ================= */}
          <Panel className="mb-6">
            <div className="flex flex-col gap-2 border-b-2 border-dashed border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl leading-none text-ink">Jabatan</h2>
                <p className="mt-1.5 text-sm text-muted">
                  Susun jabatan berdasarkan kelompok. Urutan kecil tampil lebih dahulu.
                </p>
              </div>
              <span className="eyebrow text-muted">
                {positions.length} jabatan
              </span>
            </div>

            <div className="border-b-2 border-dashed border-line px-5 py-4">
              <details open={positions.length === 0}>
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
                  <Plus className="h-4 w-4 text-forest" aria-hidden="true" />
                  Tambah jabatan
                </summary>
                <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                  <PositionForm periodId={selected.id} groups={groupOptions} />
                </div>
              </details>
            </div>

            <ul className="divide-y divide-line">
              {positions.length === 0 ? (
                <li className="px-5 py-6 text-sm text-muted">
                  Belum ada jabatan pada periode {selected.label}. Tambahkan jabatan terlebih dahulu
                  sebelum menambahkan anggota.
                </li>
              ) : null}
              {positions.map((position) => (
                <li key={position.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-medium leading-snug text-ink">{position.title}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                        <span className="rounded-full border-2 border-ink/10 bg-sun px-2 py-0.5 text-ink eyebrow text-forest">
                          {position.group_name}
                        </span>
                        <span>Urutan {position.sort_order}</span>
                        <span>· {memberCount.get(position.id) ?? 0} anggota</span>
                      </p>
                    </div>
                    <ConfirmButton
                      action={softDeletePositionAction}
                      hiddenFields={{ id: position.id }}
                      label="Arsipkan"
                      confirmText={`Arsipkan jabatan “${position.title}”? Anggota pada jabatan ini tidak akan tampil di halaman publik.`}
                      className={BTN_DANGER}
                      icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                  </div>
                  <details className="mt-3">
                    <summary className="cursor-pointer eyebrow text-muted transition-colors hover:text-ink">
                      Edit jabatan
                    </summary>
                    <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                      <PositionForm
                        periodId={selected.id}
                        groups={groupOptions}
                        initial={{
                          id: position.id,
                          title: position.title,
                          group_name: position.group_name,
                          sort_order: position.sort_order,
                        }}
                      />
                    </div>
                  </details>
                </li>
              ))}
            </ul>

            {showArchive && archivedPositions.length > 0 ? (
              <div className="border-t-2 border-dashed border-line px-5 py-4">
                <p className="eyebrow text-muted">
                  Jabatan terarsip · periode {selected.label}
                </p>
                <ul className="mt-3 divide-y divide-line border-y-2 border-line">
                  {archivedPositions.map((position) => (
                    <li key={position.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="text-sm text-muted">
                        {position.title}{" "}
                        <span className="eyebrow">
                          · {position.group_name}
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-2">
                        <ConfirmButton
                          action={restorePositionAction}
                          hiddenFields={{ id: position.id }}
                          label="Pulihkan"
                          confirmText={`Pulihkan jabatan “${position.title}”?`}
                          className={BTN_SMALL}
                          icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                        />
                        {isSuper ? (
                          <ConfirmButton
                            action={hardDeletePositionAction}
                            hiddenFields={{ id: position.id }}
                            label="Hapus permanen"
                            confirmText={`Hapus PERMANEN jabatan “${position.title}”? Anggota di bawahnya juga akan terhapus.`}
                            className={BTN_DANGER_SOFT}
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Panel>

          {/* ================= Anggota ================= */}
          <Panel>
            <div className="flex flex-col gap-2 border-b-2 border-dashed border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl leading-none text-ink">Anggota</h2>
                <p className="mt-1.5 text-sm text-muted">
                  Data pengurus periode {selected.label}. Pastikan hanya mencatat nama dan NIM yang
                  sudah terkonfirmasi.
                </p>
              </div>
              <span className="eyebrow text-muted">
                {members.length} anggota
              </span>
            </div>

            <div className="border-b-2 border-dashed border-line px-5 py-4">
              <details open={members.length === 0 && positions.length > 0}>
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
                  <Plus className="h-4 w-4 text-forest" aria-hidden="true" />
                  Tambah anggota
                </summary>
                <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                  {positions.length > 0 ? (
                    <MemberForm periodId={selected.id} positions={positionOptions} />
                  ) : (
                    <p className="text-sm text-muted">
                      Tambahkan minimal satu jabatan terlebih dahulu sebelum menambahkan anggota.
                    </p>
                  )}
                </div>
              </details>
            </div>

            <ul className="divide-y divide-line">
              {sortedMembers.length === 0 ? (
                <li className="px-5 py-6 text-sm text-muted">
                  Belum ada anggota pada periode {selected.label}.
                </li>
              ) : null}
              {sortedMembers.map((member) => (
                <li key={member.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-ink/10 bg-mist">
                        {member.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={member.photo_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="font-display text-lg text-muted" aria-hidden="true">
                            {getInitials(member.full_name)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium leading-snug text-ink">{member.full_name}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {positionTitle.get(member.position_id) ?? "Jabatan diarsipkan"}
                          {member.nim ? ` · NIM ${member.nim}` : ""}
                          {` · Urutan ${member.sort_order}`}
                        </p>
                        {member.responsibility ? (
                          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                            {member.responsibility}
                          </p>
                        ) : null}
                      </div>
                    </div>
                    <ConfirmButton
                      action={softDeleteMemberAction}
                      hiddenFields={{ id: member.id }}
                      label="Arsipkan"
                      confirmText={`Arsipkan data “${member.full_name}”? Anggota tidak akan tampil di halaman publik.`}
                      className={BTN_DANGER}
                      icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                  </div>
                  <details className="mt-3">
                    <summary className="cursor-pointer eyebrow text-muted transition-colors hover:text-ink">
                      Edit data anggota
                    </summary>
                    <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                      <MemberForm
                        periodId={selected.id}
                        positions={positionOptions}
                        initial={{
                          id: member.id,
                          position_id: member.position_id,
                          full_name: member.full_name,
                          nim: member.nim ?? "",
                          photo_url: member.photo_url ?? "",
                          responsibility: member.responsibility ?? "",
                          sort_order: member.sort_order,
                        }}
                      />
                    </div>
                  </details>
                </li>
              ))}
            </ul>

            {showArchive && archivedMembers.length > 0 ? (
              <div className="border-t-2 border-dashed border-line px-5 py-4">
                <p className="eyebrow text-muted">
                  Anggota terarsip · periode {selected.label}
                </p>
                <ul className="mt-3 divide-y divide-line border-y-2 border-line">
                  {archivedMembers.map((member) => (
                    <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="text-sm text-muted">
                        {member.full_name}
                        {member.nim ? ` · ${member.nim}` : ""} ·{" "}
                        {positionTitle.get(member.position_id) ?? "Jabatan diarsipkan"}
                      </span>
                      <span className="flex flex-wrap items-center gap-2">
                        <ConfirmButton
                          action={restoreMemberAction}
                          hiddenFields={{ id: member.id }}
                          label="Pulihkan"
                          confirmText={`Pulihkan data “${member.full_name}”?`}
                          className={BTN_SMALL}
                          icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                        />
                        {isSuper ? (
                          <ConfirmButton
                            action={hardDeleteMemberAction}
                            hiddenFields={{ id: member.id }}
                            label="Hapus permanen"
                            confirmText={`Hapus PERMANEN data “${member.full_name}”? Tindakan ini tidak dapat dibatalkan.`}
                            className={BTN_DANGER_SOFT}
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Panel>
        </>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Data pengurus hanya diisi berdasarkan informasi yang sudah dikonfirmasi. Jangan menambahkan
        nama, NIM, atau jabatan tanpa bukti resmi. Penghapusan bersifat arsip (soft delete); hapus
        permanen hanya tersedia untuk Super Admin.
      </p>
    </>
  );
}
