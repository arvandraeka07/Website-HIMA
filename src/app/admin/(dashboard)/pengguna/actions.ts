"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/supabase/config";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { can } from "@/lib/permissions";
import { firstIssue, formBoolean, formString, type FormState } from "@/lib/form";
import { inviteUserSchema, updateUserSchema } from "@/lib/validators";

async function roleIdMap(supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>) {
  const { data } = await supabase.from("roles").select("id, name");
  const map = new Map<string, string>();
  for (const row of (data ?? []) as Array<{ id: string; name: string }>) {
    map.set(row.name, row.id);
  }
  return map;
}

export async function inviteUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff(["super_admin"]);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageUsers(auth.profile.role)) {
    return { status: "error", message: "Hanya Super Admin yang dapat mengundang pengguna." };
  }

  const parsed = inviteUserSchema.safeParse({
    email: formString(formData, "email").toLowerCase(),
    full_name: formString(formData, "full_name"),
    role: formString(formData, "role"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };
  const admin = createAdminClient();
  if (!admin) {
    return {
      status: "error",
      message: "SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server. Manajemen pengguna memerlukan kunci tersebut.",
    };
  }

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("email", data.email)
    .maybeSingle<{ id: string }>();
  if (existing) {
    return {
      status: "error",
      message: "Email tersebut sudah terdaftar sebagai pengguna dashboard.",
      fieldErrors: { email: ["Email sudah terdaftar"] },
    };
  }

  const roles = await roleIdMap(supabase);
  const targetRoleId = roles.get(data.role);
  if (!targetRoleId) {
    return { status: "error", message: "Peran tidak ditemukan pada database." };
  }

  const redirectTo = `${getSiteUrl()}/auth/callback?next=/admin/reset-password`;
  const { data: invited, error } = await admin.auth.admin.inviteUserByEmail(data.email, {
    data: { full_name: data.full_name },
    redirectTo,
  });
  if (error || !invited.user) {
    const message = error?.message ?? "";
    const friendly = message.toLowerCase().includes("already")
      ? "Email tersebut sudah terdaftar di sistem autentikasi."
      : `Gagal mengirim undangan: ${message || "kesalahan tidak diketahui"}`;
    return { status: "error", message: friendly };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ full_name: data.full_name, role_id: targetRoleId, is_active: true })
    .eq("user_id", invited.user.id);
  if (profileError) {
    return {
      status: "error",
      message: `Undangan terkirim, tetapi gagal memperbarui profil: ${profileError.message}`,
    };
  }

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "invite",
    entityType: "user",
    metadata: { email: data.email, role: data.role },
  });

  revalidatePath("/admin/pengguna");
  return {
    status: "success",
    message: `Undangan dikirim ke ${data.email} sebagai ${data.role}. Pengguna perlu mengatur kata sandi melalui tautan email.`,
  };
}

export async function updateUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await requireActionStaff(["super_admin"]);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageUsers(auth.profile.role)) {
    return { status: "error", message: "Hanya Super Admin yang dapat mengubah pengguna." };
  }

  const parsed = updateUserSchema.safeParse({
    profile_id: formString(formData, "profile_id"),
    role: formString(formData, "role"),
    is_active: formBoolean(formData, "is_active"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const admin = createAdminClient();
  if (!admin) {
    return { status: "error", message: "SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server." };
  }

  const { data: target } = await admin
    .from("profiles")
    .select("id, full_name, email, is_active, roles(name)")
    .eq("id", data.profile_id)
    .maybeSingle<{
      id: string;
      full_name: string;
      email: string;
      is_active: boolean;
      roles: { name: string } | null;
    }>();
  if (!target) return { status: "error", message: "Pengguna tidak ditemukan." };

  const targetRole = target.roles?.name ?? null;
  const isSelf = target.id === auth.profile.id;

  if (isSelf && (!data.is_active || data.role !== "super_admin")) {
    return {
      status: "error",
      message: "Anda tidak dapat menonaktifkan atau menurunkan peran akun Anda sendiri.",
    };
  }

  if (target.is_active && targetRole === "super_admin" && (!data.is_active || data.role !== "super_admin")) {
    const { count } = await admin
      .from("profiles")
      .select("id, roles!inner(name)", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("roles.name", "super_admin")
      .neq("id", target.id);
    if ((count ?? 0) === 0) {
      return { status: "error", message: "Minimal harus ada satu Super Admin aktif." };
    }
  }

  const roles = await roleIdMap(supabase);
  const nextRoleId = roles.get(data.role);
  if (!nextRoleId) return { status: "error", message: "Peran tidak ditemukan pada database." };

  const { error } = await admin
    .from("profiles")
    .update({ role_id: nextRoleId, is_active: data.is_active })
    .eq("id", target.id);
  if (error) return { status: "error", message: `Gagal memperbarui pengguna: ${error.message}` };

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "update",
    entityType: "user",
    entityId: target.id,
    metadata: {
      email: target.email,
      role_from: targetRole,
      role_to: data.role,
      active_from: target.is_active,
      active_to: data.is_active,
    },
  });

  revalidatePath("/admin/pengguna");
  return {
    status: "success",
    message: `Pengguna ${target.full_name} berhasil diperbarui.`,
  };
}
