import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canEditOwnedContent } from "@/lib/permissions";
import type { ContentStatus, DocumentVisibility } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { DocumentEditForm } from "../DocumentForms";

export const metadata: Metadata = { title: "Edit Dokumen" };
export const dynamic = "force-dynamic";

interface DocumentRecord {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string;
  visibility: DocumentVisibility;
  publish_status: ContentStatus;
  uploaded_by: string | null;
  deleted_at: string | null;
}

export default async function EditDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: row } = await supabase
    .from("documents")
    .select(
      "id, title, description, category, file_path, visibility, publish_status, uploaded_by, deleted_at",
    )
    .eq("id", id)
    .maybeSingle<DocumentRecord>();

  if (!row) notFound();

  const allowed =
    row.deleted_at === null &&
    canEditOwnedContent(profile.role, row.publish_status, row.uploaded_by === profile.id);

  if (!allowed) {
    return (
      <>
        <AdminHeader eyebrow="Dokumen" title="Tidak dapat mengubah dokumen" />
        <Panel className="p-6">
          <p className="text-sm leading-relaxed text-muted">
            {row.deleted_at
              ? "Dokumen ini sudah dihapus dan berada di arsip."
              : "Anda tidak memiliki izin untuk mengubah dokumen ini. Dokumen yang sudah dipublikasikan atau milik pengguna lain hanya dapat diubah oleh Admin."}
          </p>
          <Link
            href="/admin/dokumen"
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-cream"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke daftar dokumen
          </Link>
        </Panel>
      </>
    );
  }

  const currentName = row.file_path.split("/").pop() ?? row.file_path;

  return (
    <>
      <AdminHeader
        eyebrow="Dokumen"
        title="Edit dokumen"
        description={`Mengubah: ${row.title}`}
      />
      <DocumentEditForm
        role={profile.role}
        initial={{
          id: row.id,
          title: row.title,
          description: row.description ?? "",
          category: row.category ?? "",
          visibility: row.visibility,
          publish_status: row.publish_status,
        }}
      />
      <p className="mt-4 text-xs text-muted">
        Berkas saat ini: <span className="font-mono">{currentName}</span>
      </p>
    </>
  );
}
