"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { allowedStatuses, can, canEditOwnedContent } from "@/lib/permissions";
import {
  firstIssue,
  formString,
  jakartaLocalToIso,
  type FormState,
} from "@/lib/form";
import { eventSchema } from "@/lib/validators";
import { translateDbError } from "@/lib/action-utils";
import type { ContentStatus } from "@/types/content";

interface ExistingEvent {
  id: string;
  created_by: string | null;
  publish_status: ContentStatus;
  slug: string;
}

export async function saveEventAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const id = formString(formData, "id");
  const parsed = eventSchema.safeParse({
    title: formString(formData, "title"),
    slug: formString(formData, "slug"),
    description: formString(formData, "description"),
    cover_url: formString(formData, "cover_url"),
    location: formString(formData, "location"),
    start_at: formString(formData, "start_at"),
    end_at: formString(formData, "end_at"),
    event_status: formString(formData, "event_status"),
    publish_status: formString(formData, "publish_status"),
    pic_name: formString(formData, "pic_name"),
  });

  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan kegiatan sebagai Draft atau Menunggu review.",
    };
  }

  const startAt = jakartaLocalToIso(data.start_at);
  const endAt = data.end_at ? jakartaLocalToIso(data.end_at) : null;
  if (!startAt) {
    return { status: "error", message: "Waktu mulai tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const payload = {
    title: data.title,
    slug: data.slug,
    description: data.description || null,
    cover_url: data.cover_url || null,
    location: data.location || null,
    start_at: startAt,
    end_at: endAt,
    event_status: data.event_status,
    publish_status: data.publish_status,
    pic_name: data.pic_name || null,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("events")
      .select("id, created_by, publish_status, slug")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle<ExistingEvent>();

    if (!existing) return { status: "error", message: "Kegiatan tidak ditemukan." };
    if (!canEditOwnedContent(profile.role, existing.publish_status, existing.created_by === profile.id)) {
      return {
        status: "error",
        message: "Anda tidak dapat mengubah kegiatan ini karena sudah dipublikasikan atau milik pengguna lain.",
      };
    }

    const { error } = await supabase.from("events").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "update",
      entityType: "event",
      entityId: id,
      metadata: { title: data.title, status: data.publish_status },
    });
    revalidatePath("/kegiatan");
    revalidatePath(`/kegiatan/${existing.slug}`);
    if (existing.slug !== data.slug) revalidatePath(`/kegiatan/${data.slug}`);
  } else {
    const { data: inserted, error } = await supabase
      .from("events")
      .insert({ ...payload, created_by: profile.id })
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !inserted) {
      return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan.") };
    }
    await logActivity(supabase, {
      actorId: profile.id,
      action: "create",
      entityType: "event",
      entityId: inserted.id,
      metadata: { title: data.title, status: data.publish_status },
    });
    revalidatePath("/kegiatan");
  }

  revalidatePath("/");
  revalidatePath("/admin/kegiatan");
  revalidatePath("/admin/kalender");
  revalidatePath("/admin");
  redirect("/admin/kegiatan?pesan=disimpan");
}

export async function softDeleteEventAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("events")
    .select("id, created_by, publish_status, slug, title")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingEvent & { title: string }>();

  if (!existing) return { error: "Kegiatan tidak ditemukan." };
  if (!canEditOwnedContent(auth.profile.role, existing.publish_status, existing.created_by === auth.profile.id)) {
    return { error: "Anda tidak dapat menghapus kegiatan ini." };
  }

  const { error } = await supabase
    .from("events")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "event",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidatePath("/kegiatan");
  revalidatePath(`/kegiatan/${existing.slug}`);
  revalidatePath("/");
  revalidatePath("/admin/kegiatan");
  return {};
}

export async function restoreEventAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("events").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "event",
    entityId: id,
  });
  revalidatePath("/kegiatan");
  revalidatePath("/admin/kegiatan");
  return {};
}

export async function hardDeleteEventAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "event",
    entityId: id,
  });
  revalidatePath("/kegiatan");
  revalidatePath("/admin/kegiatan");
  return {};
}
