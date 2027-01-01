import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can, canEditOwnedContent } from "@/lib/permissions";
import { cn, formatDateTime } from "@/lib/utils";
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
  hardDeleteEventAction,
  restoreEventAction,
  softDeleteEventAction,
} from "./actions";

export const metadata: Metadata = { title: "Kegiatan" };
export const dynamic = "force-dynamic";

interface EventRow {
  id: string;
  title: string;
  slug: string;
  start_at: string;
  end_at: string | null;
  location: string | null;
  event_status: ActivityStatus;
  publish_status: ContentStatus;
  created_by: string | null;
  deleted_at: string | null;
  updated_at: string;
}

export default async function AdminKegiatanPage({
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
        <AdminHeader title="Kegiatan" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  let query = supabase
    .from("events")
    .select(
      "id, title, slug, start_at, end_at, location, event_status, publish_status, created_by, deleted_at, updated_at",
    )
    .order("start_at", { ascending: false })
    .limit(100);
  query = showTrash ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);

  const { data } = await query;
  const rows = (data ?? []) as EventRow[];
  const isSuper = can.hardDelete(profile.role);
  const canRestore = can.manageAllContent(profile.role);

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Kegiatan"
        description="Kelola agenda, acara, dan kegiatan HIMA. Kegiatan yang dipublikasikan tampil di halaman Kegiatan dan Kalender."
        actions={
          <Link href="/admin/kegiatan/baru" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah kegiatan
          </Link>
        }
      />

      {sp.pesan === "disimpan" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Kegiatan berhasil disimpan.
        </div>
      ) : null}

      <Panel>
        {canRestore ? (
          <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-line px-4 py-3.5">
            <Link
              href="/admin/kegiatan"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                !showTrash ? "rounded-full border-2 border-ink bg-forest text-cream" : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Aktif
            </Link>
            <Link
              href="/admin/kegiatan?filter=sampah"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                showTrash ? "rounded-full border-2 border-ink bg-forest text-cream" : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Terhapus
            </Link>
          </div>
        ) : null}

        <AdminTable head={["Kegiatan", "Waktu", "Status", "Publikasi", "Aksi"]}>
          {rows.length === 0 ? (
            <TableEmpty colSpan={5}>
              {showTrash ? "Tidak ada kegiatan di arsip." : "Belum ada kegiatan."}
            </TableEmpty>
          ) : (
            rows.map((row) => {
              const editable =
                row.deleted_at === null &&
                canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);
              return (
                <tr key={row.id} className="align-top">
                  <td className="max-w-[320px] px-4 py-3.5">
                    <p className="font-medium leading-snug text-ink">{row.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{row.location ?? "Lokasi belum diisi"}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                      /kegiatan/{row.slug}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs leading-relaxed text-muted">
                    {formatDateTime(row.start_at)}
                    {row.end_at ? <span className="block">s.d. {formatDateTime(row.end_at)}</span> : null}
                  </td>
                  <td className="px-4 py-3.5">
                    <ActivityStatusBadge status={row.event_status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <ContentStatusBadge status={row.publish_status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {editable ? (
                        <Link
                          href={`/admin/kegiatan/${row.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                      ) : null}
                      {row.publish_status === "published" && row.deleted_at === null ? (
                        <Link
                          href={`/kegiatan/${row.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          Lihat
                        </Link>
                      ) : null}
                      {row.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteEventAction}
                            hiddenFields={{ id: row.id }}
                            label="Hapus"
                            confirmText={`Hapus kegiatan “${row.title}”? Kegiatan akan dipindahkan ke arsip.`}
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreEventAction}
                              hiddenFields={{ id: row.id }}
                              label="Pulihkan"
                              confirmText={`Pulihkan kegiatan “${row.title}”?`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteEventAction}
                              hiddenFields={{ id: row.id }}
                              label="Hapus permanen"
                              confirmText={`Hapus PERMANEN kegiatan “${row.title}”? Tindakan ini tidak dapat dibatalkan.`}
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
