import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import type { SiteSettings } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Pengaturan Website" };
export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  await requireRole(["super_admin"]);
  const supabase = await createSupabaseServerClient();

  const settings: SiteSettings = { ...DEFAULT_SETTINGS };
  if (supabase) {
    const { data } = await supabase.from("website_settings").select("key, value");
    for (const row of (data ?? []) as Array<{ key: string; value: unknown }>) {
      if (typeof row.value === "string" && row.key in settings) {
        const key = row.key as keyof SiteSettings;
        settings[key] = row.value;
      }
    }
  }

  if (!supabase) {
    return (
      <>
        <AdminHeader title="Pengaturan Website" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  return (
    <>
      <AdminHeader
        eyebrow="Sistem"
        title="Pengaturan Website"
        description="Atur identitas, tautan resmi, dan kontak yang tampil di seluruh halaman publik. Perubahan hanya dapat dilakukan oleh Super Admin dan tercatat di log aktivitas."
      />
      <SettingsForm initial={settings} />
    </>
  );
}
