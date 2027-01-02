import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can, canEditOwnedContent } from "@/lib/permissions";
import { cn, formatDate, formatFileSize } from "@/lib/utils";
import {
  getPublicDocumentUrl,
  PRIVATE_DOCUMENTS_BUCKET,
} from "@/lib/storage";
import type { ContentStatus, DocumentVisibility } from "@/types/content";
import { ContentStatusBadge } from "@/components/ui/Badge";
import {
  AdminHeader,
  AdminTable,
  Panel,
  TableEmpty,
} from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/FormParts";
import { DocumentUploadForm } from "./DocumentForms";
import {
  hardDeleteDocumentAction,
  restoreDocumentAction,
  softDeleteDocumentAction,
} from "./actions";

export const metadata: Metadata = { title: "Dokumen" };
export const dynamic = "force-dynamic";

interface DocumentRow {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  visibility: DocumentVisibility;
  publish_status: ContentStatus;
  uploaded_by: string | null;
  deleted_at: string | null;
  created_at: string;
}

export default async function AdminDokumenPage({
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
        <AdminHeader title="Dokumen" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  let query = supabase
    .from("documents")
    .select(
      "id, title, description, category, file_path, file_size, mime_type, visibility, publish_status, uploaded_by, deleted_at, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  query = showTrash ? query.not("deleted_at", "is", null) : query.is("deleted_at", null);

  const { data } = await query;
  const rows = (data ?? []) as DocumentRow[];

  // Tautan bertanda tangan untuk dokumen privat (hanya admin/super admin).
  const privatePaths = rows
    .filter((row) => row.visibility === "private" && !row.file_path.startsWith("public:"))
    .map((row) => row.file_path);
  const signedMap = new Map<string, string>();
  if (privatePaths.length > 0) {
    const { data: signed } = await supabase.storage
      .from(PRIVATE_DOCUMENTS_BUCKET)
      .createSignedUrls(privatePaths, 60 * 60);
    for (const item of signed ?? []) {
      if (item.path && item.signedUrl) signedMap.set(item.path, item.signedUrl);
    }
  }

  const isSuper = can.hardDelete(profile.role);
  const canRestore = can.manageAllContent(profile.role);

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Dokumen"
        description="Arsip internal HIMA: unggah pedoman, laporan, formulir, dan dokumen penting. Dokumen tidak ditampilkan di halaman publik."
      />

      {sp.pesan === "disimpan" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Dokumen berhasil diperbarui.
        </div>
      ) : null}

      <Panel className="mb-6">
        <details open={rows.length === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
            <span className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>
                <span className="block font-display text-xl leading-none text-ink">Unggah dokumen</span>
                <span className="mt-1 block text-sm text-muted">
                  Format PDF, DOC/DOCX, XLS/XLSX.
                </span>
              </span>
            </span>
            <span className="eyebrow text-muted">
              Formulir
            </span>
          </summary>
          <div className="border-t-2 border-dashed border-line">
            <DocumentUploadForm role={profile.role} />
          </div>
        </details>
      </Panel>

      <Panel>
        {canRestore ? (
          <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-line px-4 py-3.5">
            <Link
              href="/admin/dokumen"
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
              href="/admin/dokumen?filter=sampah"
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

        <AdminTable head={["Dokumen", "Visibilitas", "Status", "Diunggah", "Aksi"]}>
          {rows.length === 0 ? (
            <TableEmpty colSpan={5}>
              {showTrash ? "Tidak ada dokumen di arsip." : "Belum ada dokumen yang diunggah."}
            </TableEmpty>
          ) : (
            rows.map((row) => {
              const editable =
                row.deleted_at === null &&
                canEditOwnedContent(profile.role, row.publish_status, row.uploaded_by === profile.id);
              const isBundled = row.file_path.startsWith("public:") || /^https?:\/\//i.test(row.file_path);
              const href =
                row.visibility === "public"
                  ? getPublicDocumentUrl(row.file_path)
                  : signedMap.get(row.file_path) ?? "";
              return (
                <tr key={row.id} className="align-top">
                  <td className="max-w-[340px] px-4 py-3.5">
                    <p className="font-medium leading-snug text-ink">{row.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {row.category ?? "Tanpa kategori"}
                      {row.file_size ? ` · ${formatFileSize(row.file_size)}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 border px-2 py-0.5 eyebrow",
                        row.visibility === "private"
                          ? "border-warning/30 bg-warning-soft text-warning"
                          : "border-ink/10 bg-mist text-muted",
                      )}
                    >
                      {row.visibility === "private" ? (
                        <Lock className="h-3 w-3" aria-hidden="true" />
                      ) : null}
                      {row.visibility === "private" ? "Privat" : "Publik"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <ContentStatusBadge status={row.publish_status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                    {formatDate(row.created_at)}
                    {isBundled ? <span className="block text-[10px]">Berkas bawaan</span> : null}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {editable ? (
                        <Link
                          href={`/admin/dokumen/${row.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                      ) : null}
                      {row.deleted_at === null && href && href !== "#" ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Unduh
                        </a>
                      ) : null}
                      {row.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteDocumentAction}
                            hiddenFields={{ id: row.id }}
                            label="Hapus"
                            confirmText={`Hapus dokumen “${row.title}”? Dokumen akan dipindahkan ke arsip.`}
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreDocumentAction}
                              hiddenFields={{ id: row.id }}
                              label="Pulihkan"
                              confirmText={`Pulihkan dokumen “${row.title}”?`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteDocumentAction}
                              hiddenFields={{ id: row.id }}
                              label="Hapus permanen"
                              confirmText={`Hapus PERMANEN dokumen “${row.title}” beserta berkasnya? Tindakan ini tidak dapat dibatalkan.`}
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

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Dokumen <strong>Privat</strong> hanya dapat diakses oleh Admin dan Super Admin melalui tautan
        bertanda tangan yang berlaku 1 jam. Tidak ada dokumen yang ditampilkan di halaman publik.
      </p>
    </>
  );
}
