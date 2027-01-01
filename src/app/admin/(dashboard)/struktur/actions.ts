"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { can } from "@/lib/permissions";
import {
  firstIssue,
  formBoolean,
  formNumber,
  formString,
  type FormState,
} from "@/lib/form";
import { memberSchema, periodSchema, positionSchema } from "@/lib/validators";
import { translateDbError } from "@/lib/action-utils";

const ADMINS = ["admin", "super_admin"] as const;

function revalidateStructure() {
  revalidatePath("/struktur");
  revalidatePath("/admin/struktur");
  revalidatePath("/admin");
  revalidatePath("/");
}

function periodError(message: string): string {
  if (message.includes("organization_periods_label_key") || message.includes("duplicate key")) {
    if (message.includes("label")) return "Label periode sudah digunakan.";
  }
  return translateDbError(message);
}

// ---------------------------------------------------------------------------
// Periode kepengurusan
// ---------------------------------------------------------------------------
export async function savePeriodAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageStructure(auth.profile.role)) {
    return { status: "error", message: "Hanya Admin yang dapat mengelola struktur organisasi." };
  }

  const parsed = periodSchema.safeParse({
    id: formString(formData, "id") || undefined,
    label: formString(formData, "label"),
    start_date: formString(formData, "start_date"),
    end_date: formString(formData, "end_date"),
    is_active: formBoolean(formData, "is_active"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (data.start_date && !dateRegex.test(data.start_date)) {
    return { status: "error", message: "Tanggal mulai tidak valid.", fieldErrors: { start_date: ["Tanggal mulai tidak valid"] } };
  }
  if (data.end_date && !dateRegex.test(data.end_date)) {
    return { status: "error", message: "Tanggal selesai tidak valid.", fieldErrors: { end_date: ["Tanggal selesai tidak valid"] } };
  }
  if (data.start_date && data.end_date && data.end_date < data.start_date) {
    return {
      status: "error",
      message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      fieldErrors: { end_date: ["Tanggal selesai tidak boleh sebelum tanggal mulai"] },
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const id = data.id && data.id.length > 0 ? data.id : null;

  if (data.is_active) {
    let deactivate = supabase
      .from("organization_periods")
      .update({ is_active: false })
      .eq("is_active", true)
      .is("deleted_at", null);
    if (id) deactivate = deactivate.neq("id", id);
    const { error: deactivateError } = await deactivate;
    if (deactivateError) {
      return { status: "error", message: periodError(deactivateError.message) };
    }
  }

  const payload = {
    label: data.label,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    is_active: data.is_active,
  };

  if (id) {
    const { error } = await supabase.from("organization_periods").update(payload).eq("id", id);
    if (error) return { status: "error", message: periodError(error.message) };
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "update",
      entityType: "organization_period",
      entityId: id,
      metadata: { label: data.label, is_active: data.is_active },
    });
  } else {
    const { data: inserted, error } = await supabase
      .from("organization_periods")
      .insert(payload)
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !inserted) {
      return { status: "error", message: periodError(error?.message ?? "Gagal menyimpan periode.") };
    }
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "create",
      entityType: "organization_period",
      entityId: inserted.id,
      metadata: { label: data.label, is_active: data.is_active },
    });
  }

  revalidateStructure();
  return {
    status: "success",
    message: id ? "Periode berhasil diperbarui." : `Periode “${data.label}” berhasil ditambahkan.`,
  };
}

export async function activatePeriodAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: period } = await supabase
    .from("organization_periods")
    .select("id, label")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<{ id: string; label: string }>();
  if (!period) return { error: "Periode tidak ditemukan." };

  const { error: resetError } = await supabase
    .from("organization_periods")
    .update({ is_active: false })
    .eq("is_active", true)
    .is("deleted_at", null)
    .neq("id", id);
  if (resetError) return { error: periodError(resetError.message) };

  const { error } = await supabase.from("organization_periods").update({ is_active: true }).eq("id", id);
  if (error) return { error: periodError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "activate",
    entityType: "organization_period",
    entityId: id,
    metadata: { label: period.label },
  });
  revalidateStructure();
  return {};
}

export async function softDeletePeriodAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: period } = await supabase
    .from("organization_periods")
    .select("id, label, is_active")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle<{ id: string; label: string; is_active: boolean }>();
  if (!period) return { error: "Periode tidak ditemukan." };
  if (period.is_active) {
    return { error: "Periode aktif tidak dapat diarsipkan. Aktifkan periode lain terlebih dahulu." };
  }

  const { error } = await supabase
    .from("organization_periods")
    .update({ deleted_at: new Date().toISOString(), is_active: false })
    .eq("id", id);
  if (error) return { error: periodError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "organization_period",
    entityId: id,
    metadata: { label: period.label },
  });
  revalidateStructure();
  return {};
}

export async function restorePeriodAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("organization_periods").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: periodError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "organization_period",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

export async function hardDeletePeriodAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { data: period } = await supabase
    .from("organization_periods")
    .select("id, label, is_active")
    .eq("id", id)
    .maybeSingle<{ id: string; label: string; is_active: boolean }>();
  if (!period) return { error: "Periode tidak ditemukan." };
  if (period.is_active) return { error: "Periode aktif tidak dapat dihapus permanen." };

  const { error } = await supabase.from("organization_periods").delete().eq("id", id);
  if (error) return { error: periodError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "organization_period",
    entityId: id,
    metadata: { label: period.label },
  });
  revalidateStructure();
  return {};
}

// ---------------------------------------------------------------------------
// Jabatan
// ---------------------------------------------------------------------------
export async function savePositionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageStructure(auth.profile.role)) {
    return { status: "error", message: "Hanya Admin yang dapat mengelola struktur organisasi." };
  }

  const id = formString(formData, "id");
  const parsed = positionSchema.safeParse({
    period_id: formString(formData, "period_id"),
    title: formString(formData, "title"),
    group_name: formString(formData, "group_name"),
    sort_order: formNumber(formData, "sort_order", 0),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const payload = {
    period_id: data.period_id,
    title: data.title,
    group_name: data.group_name,
    sort_order: data.sort_order,
  };

  if (id) {
    const { error } = await supabase.from("organization_positions").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "update",
      entityType: "organization_position",
      entityId: id,
      metadata: { title: data.title, group: data.group_name },
    });
  } else {
    const { data: inserted, error } = await supabase
      .from("organization_positions")
      .insert(payload)
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !inserted) {
      return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan jabatan.") };
    }
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "create",
      entityType: "organization_position",
      entityId: inserted.id,
      metadata: { title: data.title, group: data.group_name },
    });
  }

  revalidateStructure();
  return {
    status: "success",
    message: id ? "Jabatan berhasil diperbarui." : `Jabatan “${data.title}” berhasil ditambahkan.`,
  };
}

export async function softDeletePositionAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase
    .from("organization_positions")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "organization_position",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

export async function restorePositionAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("organization_positions").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "organization_position",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

export async function hardDeletePositionAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("organization_positions").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "organization_position",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

// ---------------------------------------------------------------------------
// Anggota
// ---------------------------------------------------------------------------
export async function saveMemberAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageStructure(auth.profile.role)) {
    return { status: "error", message: "Hanya Admin yang dapat mengelola struktur organisasi." };
  }

  const id = formString(formData, "id");
  const parsed = memberSchema.safeParse({
    period_id: formString(formData, "period_id"),
    position_id: formString(formData, "position_id"),
    full_name: formString(formData, "full_name"),
    nim: formString(formData, "nim"),
    photo_url: formString(formData, "photo_url"),
    responsibility: formString(formData, "responsibility"),
    sort_order: formNumber(formData, "sort_order", 0),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const { data: position } = await supabase
    .from("organization_positions")
    .select("id, period_id, deleted_at")
    .eq("id", data.position_id)
    .maybeSingle<{ id: string; period_id: string; deleted_at: string | null }>();
  if (!position || position.deleted_at) {
    return {
      status: "error",
      message: "Jabatan yang dipilih tidak ditemukan atau sudah diarsipkan.",
      fieldErrors: { position_id: ["Pilih jabatan yang valid"] },
    };
  }
  if (position.period_id !== data.period_id) {
    return {
      status: "error",
      message: "Jabatan tidak sesuai dengan periode yang dipilih.",
      fieldErrors: { position_id: ["Jabatan tidak sesuai dengan periode"] },
    };
  }

  const payload = {
    period_id: data.period_id,
    position_id: data.position_id,
    full_name: data.full_name,
    nim: data.nim || null,
    photo_url: data.photo_url || null,
    responsibility: data.responsibility || null,
    sort_order: data.sort_order,
  };

  if (id) {
    const { error } = await supabase.from("organization_members").update(payload).eq("id", id);
    if (error) return { status: "error", message: translateDbError(error.message) };
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "update",
      entityType: "organization_member",
      entityId: id,
      metadata: { full_name: data.full_name },
    });
  } else {
    const { data: inserted, error } = await supabase
      .from("organization_members")
      .insert(payload)
      .select("id")
      .maybeSingle<{ id: string }>();
    if (error || !inserted) {
      return { status: "error", message: translateDbError(error?.message ?? "Gagal menyimpan anggota.") };
    }
    await logActivity(supabase, {
      actorId: auth.profile.id,
      action: "create",
      entityType: "organization_member",
      entityId: inserted.id,
      metadata: { full_name: data.full_name },
    });
  }

  revalidateStructure();
  return {
    status: "success",
    message: id ? "Data anggota berhasil diperbarui." : `Anggota “${data.full_name}” berhasil ditambahkan.`,
  };
}

export async function softDeleteMemberAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase
    .from("organization_members")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "soft_delete",
    entityType: "organization_member",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

export async function restoreMemberAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff(ADMINS);
  if (!auth.ok) return { error: auth.error };
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("organization_members").update({ deleted_at: null }).eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "restore",
    entityType: "organization_member",
    entityId: id,
  });
  revalidateStructure();
  return {};
}

export async function hardDeleteMemberAction(formData: FormData): Promise<{ error?: string }> {
  const auth = await requireActionStaff();
  if (!auth.ok) return { error: auth.error };
  if (!can.hardDelete(auth.profile.role)) {
    return { error: "Hanya Super Admin yang dapat menghapus permanen." };
  }
  const id = formString(formData, "id");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi." };

  const { error } = await supabase.from("organization_members").delete().eq("id", id);
  if (error) return { error: translateDbError(error.message) };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "hard_delete",
    entityType: "organization_member",
    entityId: id,
  });
  revalidateStructure();
  return {};
}
