"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { allowedStatuses, can, canEditOwnedContent } from "@/lib/permissions";
import { firstIssue, formNumber, formString, type FormState } from "@/lib/form";
import { albumSchema, galleryItemSchema } from "@/lib/validators";
import { translateDbError } from "@/lib/action-utils";
import type { ContentStatus } from "@/types/content";

interface ExistingAlbum {
  id: string;
  created_by: string | null;
  publish_status: ContentStatus;
  slug: string;
  title: string;
}

interface ExistingItem {
  id: string;
  album_id: string;
  created_by: string | null;
  publish_status: ContentStatus;
}

function revalidateGallery(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/galeri");
  if (slug) revalidatePath(`/galeri/${slug}`);
  revalidatePath("/admin/galeri");
  revalidatePath("/admin");
}

// ---------------------------------------------------------------------------
// Album
// ---------------------------------------------------------------------------
export async function saveAlbumAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const id = formString(formData, "id");
  const parsed = albumSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
    event_id: formString(formData, "event_id"),
    cover_url: formString(formData, "cover_url"),
    publish_status: formString(formData, "publish_status"),
  });

  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan album sebagai Draft atau Menunggu review.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const payload = {
    title: data.title,
    slug: data.slug,
    description: data.description || null,
    event_id: data.event_id || null,
    cover_url: data.cover_url || null,
    publish_status: data.publish_status,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("gallery_albums")
      .select("id, created_by, publish_status, slug, title")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle<ExistingAlbum>();

    if (!existing) return { status: "error", message: "Album tidak ditemukan." };
    if (!canEditOwnedContent(profile.role, existing.publish_status, existing.created_by === profile.id)) {
      return {
        status: "error",
        message: "Anda tidak dapat mengubah album ini karena sudah dipublikasikan atau milik pengguna lain.",
      };
    }

    const { error } = await supabase.from("gallery_albums").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "update",
      entityType: "gallery_album",
      entityId: id,
      metadata: { title: data.title, status: data.publish_status },
    });
    revalidateGallery(existing.slug);
    if (existing.slug !== data.slug) revalidateGallery(data.slug);
    redirect(`/admin/galeri/${id}?pesan=disimpan`);
  }

  const { data: inserted, error } = await supabase
    .from("gallery_albums")
    .insert({ ...payload, created_by: profile.id })
    .select("id")
    .maybeSingle<{ id: string }>();
  if (error || !inserted) {
    return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan.") };
  }

  await logActivity(supabase, {
    actorId: profile.id,
    action: "create",
    entityType: "gallery_album",
    entityId: inserted.id,
    metadata: { title: data.title, status: data.publish_status },
  });
  revalidateGallery(data.slug);
  redirect(`/admin/galeri/${inserted.id}?pesan=disimpan`);
}

export async function softDeleteAlbumAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("gallery_albums")
    .select("id, created_by, publish_status, slug, title")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingAlbum>();
  if (!existing) return { error: "Album tidak ditemukan." };
  if (!canEditOwnedContent(auth.profile.role, existing.publish_status, existing.created_by === auth.profile.id)) {
    return { error: "Anda tidak dapat menghapus album ini." };
  }

  const { error } = await supabase
    .from("gallery_albums")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "gallery_album",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidateGallery(existing.slug);
  return {};
}

export async function restoreAlbumAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("gallery_albums").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "gallery_album",
    entityId: id,
  });
  revalidateGallery();
  return {};
}

export async function hardDeleteAlbumAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  // Item album dihapus lebih dulu agar tidak bergantung pada cascade FK.
  await supabase.from("gallery_items").delete().eq("album_id", id);
  const { error } = await supabase.from("gallery_albums").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "gallery_album",
    entityId: id,
  });
  revalidateGallery();
  return {};
}

// ---------------------------------------------------------------------------
// Item galeri
// ---------------------------------------------------------------------------
export async function saveGalleryItemAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const id = formString(formData, "id");
  const parsed = galleryItemSchema.safeParse({
    album_id: formString(formData, "album_id"),
    media_type: formString(formData, "media_type"),
    caption: formString(formData, "caption"),
    alt_text: formString(formData, "alt_text"),
    media_url: formString(formData, "media_url"),
    youtube_url: formString(formData, "youtube_url"),
    sort_order: formNumber(formData, "sort_order", 0),
    publish_status: formString(formData, "publish_status"),
  });

  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan media sebagai Draft atau Menunggu review.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const payload = {
    album_id: data.album_id,
    media_type: data.media_type,
    caption: data.caption || null,
    alt_text: data.alt_text || null,
    media_url: data.media_type === "image" ? data.media_url || null : null,
    youtube_url: data.media_type === "youtube" ? data.youtube_url || null : null,
    sort_order: data.sort_order,
    publish_status: data.publish_status,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("gallery_items")
      .select("id, album_id, created_by, publish_status")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle<ExistingItem>();
    if (!existing) return { status: "error", message: "Media tidak ditemukan." };
    if (!canEditOwnedContent(profile.role, existing.publish_status, existing.created_by === profile.id)) {
      return {
        status: "error",
        message: "Anda tidak dapat mengubah media ini karena sudah dipublikasikan atau milik pengguna lain.",
      };
    }

    const { error } = await supabase.from("gallery_items").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "update",
      entityType: "gallery_item",
      entityId: id,
      metadata: { album_id: data.album_id },
    });
  } else {
    const { error } = await supabase
      .from("gallery_items")
      .insert({ ...payload, created_by: profile.id });
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "create",
      entityType: "gallery_item",
      metadata: { album_id: data.album_id },
    });
  }

  revalidateGallery();
  revalidatePath(`/admin/galeri/${data.album_id}`);
  return { status: "success", message: "Media galeri berhasil disimpan." };
}

export async function softDeleteGalleryItemAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("gallery_items")
    .select("id, album_id, created_by, publish_status")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingItem>();
  if (!existing) return { error: "Media tidak ditemukan." };
  if (!canEditOwnedContent(auth.profile.role, existing.publish_status, existing.created_by === auth.profile.id)) {
    return { error: "Anda tidak dapat menghapus media ini." };
  }

  const { error } = await supabase
    .from("gallery_items")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "gallery_item",
    entityId: id,
  });
  revalidateGallery();
  return {};
}

export async function restoreGalleryItemAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("gallery_items").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "gallery_item",
    entityId: id,
  });
  revalidateGallery();
  return {};
}

export async function hardDeleteGalleryItemAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "gallery_item",
    entityId: id,
  });
  revalidateGallery();
  return {};
}
