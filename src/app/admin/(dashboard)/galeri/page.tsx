import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can, canEditOwnedContent } from "@/lib/permissions";
import { cn, formatDate } from "@/lib/utils";
import type { ContentStatus } from "@/types/content";
import { ContentStatusBadge } from "@/components/ui/Badge";
import {
  AdminHeader,
  AdminTable,
  Panel,
  TableEmpty,
  adminBtnPrimary,
} from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/FormParts";
import {
  hardDeleteAlbumAction,
  restoreAlbumAction,
  softDeleteAlbumAction,
} from "./actions";

export const metadata: Metadata = { title: "Galeri" };
export const dynamic = "force-dynamic";

interface AlbumRow {
  id: string;
  title: string;
  slug: string;
  cover_url: string | null;
  publish_status: ContentStatus;
  created_by: string | null;
  deleted_at: string | null;
  created_at: string;
  items: Array<{ count: number }>;
  event: { title: string } | null;
}

export default async function AdminGaleriPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const profile = await requireStaff();
  const sp = await searchParams;
  const showTrash = sp.filter === "sampah" && can.manageAllContent(profile.role);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Galeri" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  let query = supabase
    .from("gallery_albums")
    .select(
      "id, title, slug, cover_url, publish_status, created_by, deleted_at, created_at, items:gallery_items(count), event:events(title)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  query = showTrash ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);

  const { data } = await query;
  const rows = (data ?? []) as unknown as AlbumRow[];
  const isSuper = can.hardDelete(profile.role);
  const canRestore = can.manageAllContent(profile.role);

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Galeri"
        description="Kelola album foto dan video kegiatan HIMA. Album tampil di halaman publik bila dipublikasikan dan memiliki media."
        actions={
          <Link href="/admin/galeri/baru" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat album
          </Link>
        }
      />

      {sp.filter === "baru" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Album berhasil dibuat. Silakan tambahkan media.
        </div>
      ) : null}

      <Panel>
        {canRestore ? (
          <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-line px-4 py-3.5">
            <Link
              href="/admin/galeri"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                !showTrash
                  ? "rounded-full border-2 border-ink bg-forest text-cream"
                  : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Aktif
            </Link>
            <Link
              href="/admin/galeri?filter=sampah"
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                showTrash
                  ? "rounded-full border-2 border-ink bg-forest text-cream"
                  : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              Terhapus
            </Link>
          </div>
        ) : null}

        <AdminTable head={["Album", "Jumlah media", "Status", "Dibuat", "Aksi"]}>
          {rows.length === 0 ? (
            <TableEmpty colSpan={5}>
              {showTrash ? "Tidak ada album di arsip." : "Belum ada album galeri."}
            </TableEmpty>
          ) : (
            rows.map((row) => {
              const itemCount = row.items?.[0]?.count ?? 0;
              const editable =
                row.deleted_at === null &&
                canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);
              return (
                <tr key={row.id} className="align-top">
                  <td className="px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <div className="hidden h-14 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink/10 bg-mist sm:block">
                        {row.cover_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={row.cover_url} alt="" className="h-full w-full object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium leading-snug text-ink">{row.title}</p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                          /galeri/{row.slug}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {row.event?.title ? `Kegiatan: ${row.event.title}` : "Tanpa kegiatan terkait"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-muted">{itemCount}</td>
                  <td className="px-4 py-3.5">
                    <ContentStatusBadge status={row.publish_status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                    {formatDate(row.created_at)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/galeri/${row.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        {editable ? "Edit" : "Kelola media"}
                      </Link>
                      {row.publish_status === "published" && row.deleted_at === null ? (
                        <Link
                          href={`/galeri/${row.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          Lihat
                        </Link>
                      ) : null}
                      {row.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteAlbumAction}
                            hiddenFields={{ id: row.id }}
                            label="Hapus"
                            confirmText={`Hapus album “${row.title}”? Album akan dipindahkan ke arsip.`}
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreAlbumAction}
                              hiddenFields={{ id: row.id }}
                              label="Pulihkan"
                              confirmText={`Pulihkan album “${row.title}”?`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteAlbumAction}
                              hiddenFields={{ id: row.id }}
                              label="Hapus permanen"
                              confirmText={`Hapus PERMANEN album “${row.title}” beserta seluruh medianya? Tindakan ini tidak dapat dibatalkan.`}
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
