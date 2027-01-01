import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can, canEditOwnedContent } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { ActivityStatus, ContentStatus } from "@/types/content";
import { ActivityStatusBadge, ContentStatusBadge } from "@/components/ui/Badge";
import {
  AdminHeader,
  AdminTable,
  Panel,
  TableEmpty,
  adminBtnPrimary,
} from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/FormParts";
import {
  hardDeleteProgramAction,
  restoreProgramAction,
  softDeleteProgramAction,
} from "./actions";

export const metadata: Metadata = { title: "Program Kerja" };
export const dynamic = "force-dynamic";

interface ProgramRow {
  id: string;
  title: string;
  schedule_label: string | null;
  program_status: ActivityStatus;
  publish_status: ContentStatus;
  sort_order: number;
  is_featured: boolean;
  created_by: string | null;
  deleted_at: string | null;
  period: { label: string } | null;
}

export default async function AdminProgramPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; pesan?: string }>;
}) {
  const profile = await requireStaff();
  const sp = await searchParams;
  const showTrash = sp.filter === "sampah" && can.manageAllContent(profile.role);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Program Kerja" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  let query = supabase
    .from("work_programs")
    .select(
      "id, title, schedule_label, program_status, publish_status, sort_order, is_featured, created_by, deleted_at, period:organization_periods(label)",
    )
    .order("sort_order", { ascending: true })
    .limit(100);
  query = showTrash ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);

  const { data } = await query;
  const rows = (data ?? []) as unknown as ProgramRow[];
  const isSuper = can.hardDelete(profile.role);
  const canRestore = can.manageAllContent(profile.role);

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Program Kerja"
        description="Kelola program kerja per periode kepengurusan. Program berstatus Dipublikasikan tampil di halaman Program Kerja dan beranda."
        actions={
          <Link href="/admin/program-kerja/baru" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah program
          </Link>
        }
      />

      {sp.pesan === "disimpan" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Program kerja berhasil disimpan.
        </div>
      ) : null}

      <Panel>
        {canRestore ? (
          <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-line px-4 py-3.5">
            <Link
              href="/admin/program-kerja"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                !showTrash ? "rounded-full border-2 border-ink bg-forest text-cream" : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Aktif
            </Link>
            <Link
              href="/admin/program-kerja?filter=sampah"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                showTrash ? "rounded-full border-2 border-ink bg-forest text-cream" : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Terhapus
            </Link>
          </div>
        ) : null}

        <AdminTable head={["Urutan", "Program", "Jadwal", "Status", "Publikasi", "Aksi"]}>
          {rows.length === 0 ? (
            <TableEmpty colSpan={6}>
              {showTrash ? "Tidak ada program di arsip." : "Belum ada program kerja."}
            </TableEmpty>
          ) : (
            rows.map((row) => {
              const editable =
                row.deleted_at === null &&
                canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);
              return (
                <tr key={row.id} className="align-top">
                  <td className="px-4 py-3.5 font-mono text-xs text-muted">{row.sort_order}</td>
                  <td className="max-w-[300px] px-4 py-3.5">
                    <p className="font-medium leading-snug text-ink">{row.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {row.period?.label ? `Periode ${row.period.label}` : "Tanpa periode"}
                      {row.is_featured ? " · Unggulan" : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-muted">{row.schedule_label ?? "—"}</td>
                  <td className="px-4 py-3.5">
                    <ActivityStatusBadge status={row.program_status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <ContentStatusBadge status={row.publish_status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {editable ? (
                        <Link
                          href={`/admin/program-kerja/${row.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                      ) : null}
                      {row.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteProgramAction}
                            hiddenFields={{ id: row.id }}
                            label="Hapus"
                            confirmText={`Hapus program “${row.title}”? Program akan dipindahkan ke arsip.`}
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreProgramAction}
                              hiddenFields={{ id: row.id }}
                              label="Pulihkan"
                              confirmText={`Pulihkan program “${row.title}”?`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteProgramAction}
                              hiddenFields={{ id: row.id }}
                              label="Hapus permanen"
                              confirmText={`Hapus PERMANEN program “${row.title}”? Tindakan ini tidak dapat dibatalkan.`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-danger/30 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-white"
                              icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
