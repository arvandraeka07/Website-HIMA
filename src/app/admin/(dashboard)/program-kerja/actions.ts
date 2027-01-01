"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { allowedStatuses, can, canEditOwnedContent } from "@/lib/permissions";
import { firstIssue, formBoolean, formNumber, formString, type FormState } from "@/lib/form";
import { workProgramSchema } from "@/lib/validators";
import { translateDbError } from "@/lib/action-utils";
import type { ContentStatus } from "@/types/content";

interface ExistingProgram {
  id: string;
  created_by: string | null;
  publish_status: ContentStatus;
  title: string;
}

export async function saveProgramAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { status: "error", message: auth.error };
  const { profile } = auth;

  const id = formString(formData, "id");
  const parsed = workProgramSchema.safeParse({
    title: formString(formData, "title"),
    description: formString(formData, "description"),
    schedule_label: formString(formData, "schedule_label"),
    start_date: formString(formData, "start_date"),
    end_date: formString(formData, "end_date"),
    period_id: formString(formData, "period_id"),
    program_status: formString(formData, "program_status"),
    publish_status: formString(formData, "publish_status"),
    is_featured: formBoolean(formData, "is_featured"),
    sort_order: formNumber(formData, "sort_order", 0),
  });

  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  if (!allowedStatuses(profile.role).includes(data.publish_status)) {
    return {
      status: "error",
      message: "Peran Anda hanya dapat menyimpan program sebagai Draft atau Menunggu review.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const payload = {
    period_id: data.period_id || null,
    title: data.title,
    description: data.description || null,
    schedule_label: data.schedule_label || null,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    program_status: data.program_status,
    publish_status: data.publish_status,
    is_featured: data.is_featured,
    sort_order: data.sort_order,
  };

  if (id) {
    const { data: existing } = await supabase
      .from("work_programs")
      .select("id, created_by, publish_status, title")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle<ExistingProgram>();

    if (!existing) return { status: "error", message: "Program kerja tidak ditemukan." };
    if (!canEditOwnedContent(profile.role, existing.publish_status, existing.created_by === profile.id)) {
      return {
        status: "error",
        message: "Anda tidak dapat mengubah program ini karena sudah dipublikasikan atau milik pengguna lain.",
      };
    }

    const { error } = await supabase.from("work_programs").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };

    await logActivity(supabase, {
      actorId: profile.id,
      action: "update",
      entityType: "work_program",
      entityId: id,
      metadata: { title: data.title, status: data.publish_status },
    });
  } else {
    const { data: inserted, error } = await supabase
      .from("work_programs")
      .insert({ ...payload, created_by: profile.id })
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !inserted) {
      return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan.") };
    }
    await logActivity(supabase, {
      actorId: profile.id,
      action: "create",
      entityType: "work_program",
      entityId: inserted.id,
      metadata: { title: data.title, status: data.publish_status },
    });
  }

  revalidatePath("/");
  revalidatePath("/program-kerja");
  revalidatePath("/admin/program-kerja");
  revalidatePath("/admin");
  redirect("/admin/program-kerja?pesan=disimpan");
}

export async function softDeleteProgramAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: existing } = await supabase
    .from("work_programs")
    .select("id, created_by, publish_status, title")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<ExistingProgram>();

  if (!existing) return { error: "Program kerja tidak ditemukan." };
  if (!canEditOwnedContent(auth.profile.role, existing.publish_status, existing.created_by === auth.profile.id)) {
    return { error: "Anda tidak dapat menghapus program kerja ini." };
  }

  const { error } = await supabase
    .from("work_programs")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "work_program",
    entityId: id,
    metadata: { title: existing.title },
  });
  revalidatePath("/program-kerja");
  revalidatePath("/");
  revalidatePath("/admin/program-kerja");
  return {};
}

export async function restoreProgramAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(["admin", "super_admin"]);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("work_programs").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "work_program",
    entityId: id,
  });
  revalidatePath("/program-kerja");
  revalidatePath("/admin/program-kerja");
  return {};
}

export async function hardDeleteProgramAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("work_programs").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "work_program",
    entityId: id,
  });
  revalidatePath("/program-kerja");
  revalidatePath("/admin/program-kerja");
  return {};
}
