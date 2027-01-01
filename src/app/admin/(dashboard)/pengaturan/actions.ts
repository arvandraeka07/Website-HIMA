"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireActionStaff } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { can } from "@/lib/permissions";
import { firstIssue, formString, type FormState } from "@/lib/form";
import { settingsSchema } from "@/lib/validators";

export async function saveSettingsAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await requireActionStaff(["super_admin"]);
  if (!auth.ok) return { status: "error", message: auth.error };
  if (!can.manageSettings(auth.profile.role)) {
    return { status: "error", message: "Hanya Super Admin yang dapat mengubah pengaturan website." };
  }

  const parsed = settingsSchema.safeParse({
    site_description: formString(formData, "site_description"),
    instagram_url: formString(formData, "instagram_url"),
    campus_url: formString(formData, "campus_url"),
    contact_email: formString(formData, "contact_email"),
    contact_phone: formString(formData, "contact_phone"),
    address: formString(formData, "address"),
  });
  if (!parsed.success) return { status: "error", ...firstIssue(parsed.error.issues) };
  const data = parsed.data;

  // Normalisasi URL agar konsisten.
  const instagram = data.instagram_url.replace(/\/+$/, "") + "/";
  const campus = data.campus_url.replace(/\/+$/, "") + "/";

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Supabase belum dikonfigurasi." };

  const now = new Date().toISOString();
  const rows = [
    { key: "site_description", value: data.site_description },
    { key: "instagram_url", value: instagram },
    { key: "campus_url", value: campus },
    { key: "contact_email", value: data.contact_email },
    { key: "contact_phone", value: data.contact_phone },
    { key: "address", value: data.address },
  ].map((row) => ({ ...row, updated_by: auth.profile.id, updated_at: now }));

  const { error } = await supabase.from("website_settings").upsert(rows, { onConflict: "key" });
  if (error) {
    return { status: "error", message: `Gagal menyimpan pengaturan: ${error.message}` };
  }

  await logActivity(supabase, {
    actorId: auth.profile.id,
    action: "update",
    entityType: "website_settings",
    metadata: { keys: rows.map((row) => row.key) },
  });

  revalidatePath("/");
  revalidatePath("/kontak");
  revalidatePath("/tentang");
  revalidatePath("/admin/pengaturan");
  return { status: "success", message: "Pengaturan website berhasil disimpan." };
}
