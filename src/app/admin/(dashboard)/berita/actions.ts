"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { can, canEditOwnedContent, allowedStatuses } from "@/lib/permissions";
import {
  firstIssue,
  formBoolean,
  formString,
  jakartaLocalToIso,
  type FormState,
} from "@/lib/form";
import { categorySchema, newsSchema } from "@/lib/validators";
import type { ContentStatus } from "@/types/content";

function revalidateNews(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/berita");
  if (slug) revalidatePath(`/berita/${slug}`);
  revalidatePath("/admin/berita");
  revalidatePath("/admin");
}

function translateDbError(message: string): string {
  if (message.includes("duplicate key") || message.includes("unique constraint")) {
    return "Slug sudah digunakan oleh konten lain. Gunakan slug yang berbeda.";
  }
  if (message.toLowerCase().includes("row-level security")) {
    return "Anda tidak memiliki izin untuk menyimpan perubahan ini.";
  }
  return `Gagal menyimpan: ${message}`;
}

interface ExistingNews {
  id: string;
  author_id: string | null;
  status: ContentStatus;
  slug: string;
}

export async function saveNewsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const id = formString(formData, "id");
  const parsed = newsSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    excerpt: formString(formData, "excerpt"),
    content: formString(formData, "content"),
    cover_url: formString(formData, "cover_url"),
    category_id: formString(formData, "category_id"),
    status: formString(formData, "status"),
    is_featured: formBoolean(formData, "is_featured"),
    published_at: formString(formData, "published_at"),
  });

  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan berita sebagai draft atau menunggu review.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const publishedAt =
    data.status === "published"
      ? (jakartaLocalToIso(data.published_at) ?? new Date().toISOString())
      : data.published_at
        ? jakartaLocalToIso(data.published_at)
        : null;

  const payload = {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt || null,
    content: data.content,
    cover_url: data.cover_url || null,
    category_id: data.category_id || null,
    status: data.status,
    is_featured: data.is_featured,
    published_at: publishedAt,
  };

  if (id) {
    const { data: existing, error: fetchError } = await supabase
      .from("news")
      .select("id, author_id, status, slug")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle<ExistingNews>();

    if (fetchError || !existing) {
      return { status: "error", message: "Berita tidak ditemukan atau sudah dihapus." };
    }
    if (!canEditOwnedContent(profile.role, existing.status, existing.author_id === profile.id)) {
      return {
        status: "error",
        message: "Anda tidak dapat mengubah berita ini karena sudah dipublikasikan atau milik pengguna lain.",
      };
    }

    const { error } = await supabase.from("news").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "update",
      entityType: "news",
      entityId: id,
      metadata: { title: data.title, status: data.status },
    });
    revalidateNews(existing.slug);
    if (existing.slug !== data.slug) revalidateNews(data.slug);
  } else {
    const { data: inserted, error } = await supabase
      .from("news")
      .insert({ ...payload, author_id: profile.id })
      .select("id")
      .maybeSingle<{ id: string }>();

    if (error || !inserted) {
      return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan.") };
    }

    await logActivity(supabase, {
      actorId: profile.id,
      action: "create",
      entityType: "news",
      entityId: inserted.id,
      metadata: { title: data.title, status: data.status },
    });
    revalidateNews(data.slug);
  }

  redirect("/admin/berita?pesan=disimpan");
}

export async function softDeleteNewsAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const { profile } = auth;
  const id = formString(formData, "id");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("news")
    .select("id, author_id, status, slug, title")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingNews & { title: string }>();

  if (!existing) return { error: "Berita tidak ditemukan." };
  if (!canEditOwnedContent(profile.role, existing.status, existing.author_id === profile.id)) {
    return { error: "Anda tidak dapat menghapus berita ini." };
  }

  const { error } = await supabase
    .from("news")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: profile.id,
    action: "soft_delete",
    entityType: "news",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidatePath("/berita");
  revalidatePath(`/berita/${existing.slug}`);
  revalidatePath("/");
  revalidatePath("/admin/berita");
  return {};
}

export async function restoreNewsAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("news").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "news",
    entityId: id,
  });
  revalidatePath("/berita");
  revalidatePath("/admin/berita");
  revalidatePath("/");
  return {};
}

export async function hardDeleteNewsAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("news").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "news",
    entityId: id,
  });
  revalidatePath("/berita");
  revalidatePath("/admin/berita");
  revalidatePath("/");
  return {};
}

// ---------------------------------------------------------------------------
// Kategori berita
// ---------------------------------------------------------------------------
export async function saveCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageCategories(auth.profile.role)) {
    return { status: "error", message: "Hanya Admin dan Super Admin yang dapat mengelola kategori." };
  }

  const parsed = categorySchema.safeParse({
    name: formString(formData, "name"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("news_categories").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
  });
  if (error) {
    return {
      status: "error",
      message: translateDbError(error.message).replace("Slug sudah", "Nama atau slug kategori sudah"),
    };
  }

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "create",
    entityType: "news_category",
    metadata: { name: parsed.data.name },
  });
  revalidatePath("/berita");
  revalidatePath("/admin/berita");
  return { status: "success", message: "Kategori berhasil ditambahkan." };
}

export async function deleteCategoryAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.manageCategories(auth.profile.role)) {
    return { error: "Hanya Admin dan Super Admin yang dapat menghapus kategori." };
  }
  const id = formString(formData, "id");

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase
    .from("news_categories")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "news_category",
    entityId: id,
  });
  revalidatePath("/berita");
  revalidatePath("/admin/berita");
  return {};
}

