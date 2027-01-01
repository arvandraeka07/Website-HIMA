import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/admin/ui";
import { ProgramForm } from "../ProgramForm";

export const metadata: Metadata = { title: "Tambah Program Kerja" };
export const dynamic = "force-dynamic";

export default async function NewProgramPage() {
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  const { data: periods } = supabase
    ? await supabase
        .from("organization_periods")
        .select("id, label")
        .is("deleted_at", null)
        .order("label", { ascending: false })
    : { data: [] };

  const periodList = (periods ?? []) as Array<{ id: string; label: string }>;
  const active = periodList[0];

  return (
    <>
      <AdminHeader
        eyebrow="Program Kerja"
        title="Tambah program kerja"
        description="Program kerja baru dapat langsung dipublikasikan oleh Admin."
      />
      <ProgramForm
        role={profile.role}
        periods={periodList}
        initial={{
          title: "",
          description: "",
          schedule_label: "",
          start_date: "",
          end_date: "",
          period_id: active?.id ?? "",
          program_status: "planned",
          publish_status: "draft",
          is_featured: true,
          sort_order: 0,
        }}
      />
    </>
  );
}
