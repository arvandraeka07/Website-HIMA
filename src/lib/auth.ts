import { cache } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";
import { isRole, hasRole } from "./permissions";
import type { RoleName } from "@/types/content";

export interface StaffProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role: RoleName;
  avatar_url: string | null;
  is_active: boolean;
}

interface ProfileRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  is_active: boolean;
  roles: { name: string } | null;
}

/**
 * Profil staf yang sedang login (dengan peran). Di-cache per request.
 * Mengembalikan null bila belum login, nonaktif, atau Supabase belum dikonfigurasi.
 */
export const getStaffProfile = cache(async (): Promise<StaffProfile | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data } = await supabase
      .from("profiles")
      .select("id, user_id, full_name, email, avatar_url, is_active, roles(name)")
      .eq("user_id", user.id)
      .maybeSingle<ProfileRow>();

    if (!data || !data.is_active) return null;

    const role = data.roles?.name;
    if (!isRole(role)) return null;

    return {
      id: data.id,
      user_id: data.user_id,
      full_name: data.full_name,
      email: data.email,
      role,
      avatar_url: data.avatar_url,
      is_active: data.is_active,
    };
  } catch {
    return null;
  }
});

/** Untuk halaman admin: wajib login & aktif. */
export async function requireStaff(): Promise<StaffProfile> {
  const profile = await getStaffProfile();
  if (!profile) redirect("/admin/login");
  return profile;
}

/** Untuk halaman admin dengan peran terbatas. */
export async function requireRole(allowed: readonly RoleName[]): Promise<StaffProfile> {
  const profile = await requireStaff();
  if (!hasRole(profile.role, allowed)) redirect("/admin?denied=1");
  return profile;
}

export type ActionStaffResult =
  | { ok: true; profile: StaffProfile }
  | { ok: false; error: string };

/**
 * Untuk Server Actions: tidak melempar redirect, mengembalikan error yang bisa
 * ditampilkan di form bila sesi tidak valid atau peran tidak diizinkan.
 */
export async function requireActionStaff(allowed?: readonly RoleName[]): Promise<ActionStaffResult> {
  const profile = await getStaffProfile();
  if (!profile) {
    return { ok: false, error: "Sesi Anda telah berakhir. Silakan masuk kembali." };
  }
  if (allowed && !hasRole(profile.role, allowed)) {
    return { ok: false, error: "Anda tidak memiliki izin untuk tindakan ini." };
  }
  return { ok: true, profile };
}
