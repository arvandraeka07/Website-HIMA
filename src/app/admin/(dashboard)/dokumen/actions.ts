"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { allowedStatuses, can, canEditOwnedContent } from "@/lib/permissions";
import {
  firstIssue,
  formFile,
  formString,
  type FormState,
} from "@/lib/form";
import { documentSchema } from "@/lib/validators";
import { translateDbError } from "@/lib/action-utils";
import {
  buildDocumentPath,
  isAllowedDocumentType,
  MAX_DOCUMENT_SIZE_MB,
  PRIVATE_DOCUMENTS_BUCKET,
  PUBLIC_DOCUMENTS_BUCKET,
} from "@/lib/storage";
import type { ContentStatus, DocumentVisibility } from "@/types/content";

interface ExistingDocument {
  id: string;
  title: string;
  uploaded_by: string | null;
  publish_status: ContentStatus;
  visibility: DocumentVisibility;
  file_path: string;
}

function bucketFor(visibility: DocumentVisibility): string {
  return visibility === "private" ? PRIVATE_DOCUMENTS_BUCKET : PUBLIC_DOCUMENTS_BUCKET;
}

function revalidateDocuments() {
  revalidatePath("/dokumen");
  revalidatePath("/admin/dokumen");
  revalidatePath("/admin");
  revalidatePath("/");
}

async function uploadFile(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  bucket: string,
  file: File,
): Promise<{ path?: string; error?: string }> {
  if (!isAllowedDocumentType(file.type, file.name)) {
    return {
      error:
        "Format dokumen tidak didukung. Gunakan PDF, DOC/DOCX, atau XLS/XLSX.",
    };
  }
  if (file.size > MAX_DOCUMENT_SIZE_MB * 1024 * 1024) {
    return { error: `Ukuran dokumen maksimal ${MAX_DOCUMENT_SIZE_MB} MB.` };
  }
  const path = buildDocumentPath(bucket, file);
  const buffer = await file.arrayBuffer();
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || "application/octet-stream",
    cacheControl: "3600",
    upsert: false,
  });
  if (error) return { error: `Gagal mengunggah berkas: ${error.message}` };
  return { path };
}

export async function uploadDocumentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const parsed = documentSchema.safeParse({
    title: formString(formData, "title"),
    description: formString(formData, "description"),
    category: formString(formData, "category"),
    visibility: formString(formData, "visibility"),
    publish_status: formString(formData, "publish_status"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan dokumen sebagai Draft atau Menunggu review.",
    };
  }

  if (data.visibility === "private" && !can.manageAllContent(profile.role)) {
    return {
      status: "error",
      message: "Dokumen privat hanya dapat dikelola oleh Admin dan Super Admin.",
    };
  }

  const file = formFile(formData, "file");
  if (!file) {
    return {
      status: "error",
      message: "Pilih berkas dokumen yang akan diunggah.",
      fieldErrors: { file: ["Berkas wajib dipilih"] },
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const bucket = bucketFor(data.visibility);
  const uploaded = await uploadFile(supabase, bucket, file);
  if (!uploaded.path) {
    return {
      status: "error",
      message: uploaded.error ?? "Gagal mengunggah berkas.",
      fieldErrors: { file: [uploaded.error ?? "Gagal mengunggah berkas."] },
    };
  }

  const { data: inserted, error } = await supabase
    .from("documents")
    .insert({
      title: data.title,
      description: data.description || null,
      category: data.category || null,
      file_path: uploaded.path,
      file_size: file.size,
      mime_type: file.type || null,
      visibility: data.visibility,
      publish_status: data.publish_status,
      uploaded_by: profile.id,
    })
    .select("id")
    .maybeSingle<{ id: string }>();

  if (error || !inserted) {
    // Bersihkan berkas agar tidak menjadi yatim bila pencatatan gagal.
    await supabase.storage.from(bucket).remove([uploaded.path]);
    return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan.") };
  }

  await logActivity(supabase, {
    actorId: profile.id,
    action: "create",
    entityType: "document",
    entityId: inserted.id,
    metadata: { title: data.title, visibility: data.visibility },
  });
  revalidateDocuments();
  return { status: "success", message: `Dokumen “${data.title}” berhasil diunggah.` };
}

export async function updateDocumentAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;
  const id = formString(formData, "id");

  const parsed = documentSchema.safeParse({
    title: formString(formData, "title"),
    description: formString(formData, "description"),
    category: formString(formData, "category"),
    visibility: formString(formData, "visibility"),
    publish_status: formString(formData, "publish_status"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan dokumen sebagai Draft atau Menunggu review.",
    };
  }
  if (data.visibility === "private" && !can.manageAllContent(profile.role)) {
    return { status: "error", message: "Dokumen privat hanya dapat dikelola oleh Admin." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("documents")
    .select("id, title, uploaded_by, publish_status, visibility, file_path")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingDocument>();

  if (!existing) return { status: "error", message: "Dokumen tidak ditemukan." };
  if (
    !canEditOwnedContent(profile.role, existing.publish_status, existing.uploaded_by === profile.id)
  ) {
    return {
      status: "error",
      message: "Anda tidak dapat mengubah dokumen ini karena sudah dipublikasikan atau milik pengguna lain.",
    };
  }

  let filePath = existing.file_path;
  let fileSize: number | null = null;
  let mimeType: string | null = null;
  let fileChanged = false;
  const oldBucket = bucketFor(existing.visibility);
  const newBucket = bucketFor(data.visibility);

  const newFile = formFile(formData, "file");
  if (newFile) {
    const uploaded = await uploadFile(supabase, newBucket, newFile);
    if (!uploaded.path) {
      return {
        status: "error",
        message: uploaded.error ?? "Gagal mengunggah berkas.",
        fieldErrors: { file: [uploaded.error ?? "Gagal mengunggah berkas."] },
      };
    }
    filePath = uploaded.path;
    fileSize = newFile.size;
    mimeType = newFile.type || null;
    fileChanged = true;
  } else if (oldBucket !== newBucket) {
    // Pindahkan objek ke bucket sesuai visibilitas baru.
    const { data: blob, error: downloadError } = await supabase.storage
      .from(oldBucket)
      .download(existing.file_path);
    if (downloadError || !blob) {
      return {
        status: "error",
        message: "Gagal memindahkan berkas ke lokasi visibilitas baru. Unggah ulang berkas.",
      };
    }
    const buffer = await blob.arrayBuffer();
    const { error: uploadError } = await supabase.storage.from(newBucket).upload(existing.file_path, buffer, {
      contentType: blob.type || "application/octet-stream",
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) {
      return { status: "error", message: `Gagal memindahkan berkas: ${uploadError.message}` };
    }
    fileChanged = true;
  }

  const { error } = await supabase
    .from("documents")
    .update({
      title: data.title,
      description: data.description || null,
      category: data.category || null,
      visibility: data.visibility,
      publish_status: data.publish_status,
      file_path: filePath,
      ...(fileChanged ? { file_size: fileSize, mime_type: mimeType } : {}),
    })
    .eq("id", id);

  if (error) return { status: "error", message: translateDbError(error.message) };

  if (fileChanged) {
    await supabase.storage.from(oldBucket).remove([existing.file_path]);
  }

  await logActivity(supabase, {
    actorId: profile.id,
    action: "update",
    entityType: "document",
    entityId: id,
    metadata: { title: data.title, visibility: data.visibility, status: data.publish_status },
  });
  revalidateDocuments();
  redirect("/admin/dokumen?pesan=disimpan");
}

export async function softDeleteDocumentAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("documents")
    .select("id, title, uploaded_by, publish_status, visibility, file_path")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingDocument>();
  if (!existing) return { error: "Dokumen tidak ditemukan." };
  if (
    !canEditOwnedContent(auth.profile.role, existing.publish_status, existing.uploaded_by === auth.profile.id)
  ) {
    return { error: "Anda tidak dapat menghapus dokumen ini." };
  }

  const { error } = await supabase
    .from("documents")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "document",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidateDocuments();
  return {};
}

export async function restoreDocumentAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("documents").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "document",
    entityId: id,
  });
  revalidateDocuments();
  return {};
}

export async function hardDeleteDocumentAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("documents")
    .select("id, title, uploaded_by, publish_status, visibility, file_path")
    .eq("id", id)
    .maybeSingle<ExistingDocument>();
  if (!existing) return { error: "Dokumen tidak ditemukan." };

  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  if (!existing.file_path.startsWith("public:") && !/^https?:\/\//i.test(existing.file_path)) {
    await supabase.storage.from(bucketFor(existing.visibility)).remove([existing.file_path]);
  }

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "document",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidateDocuments();
  return {};
}
