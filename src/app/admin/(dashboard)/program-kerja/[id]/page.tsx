import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canEditOwnedContent } from "@/lib/permissions";
import type { ActivityStatus, ContentStatus } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { ProgramForm } from "../ProgramForm";

export const metadata: Metadata = { title: "Edit Program Kerja" };

interface ProgramRecord {
  id: string;
  period_id: string | null;
  title: string;
  description: string | null;
  schedule_label: string | null;
  start_date: string | null;
  end_date: string | null;
  program_status: ActivityStatus;
  publish_status: ContentStatus;
  is_featured: boolean;
  sort_order: number;
  created_by: string | null;
  deleted_at: string | null;
}

export default async function EditProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const [{ data: row }, { data: periods }] = await Promise.all([
    supabase
      .from("work_programs")
      .select(
        "id, period_id, title, description, schedule_label, start_date, end_date, program_status, publish_status, is_featured, sort_order, created_by, deleted_at",
      )
      .eq("id", id)
      .maybeSingle<ProgramRecord>(),
    supabase
      .from("organization_periods")
      .select("id, label")
      .is("deleted_at", null)
      .order("label", { ascending: false }),
  ]);

  if (!row) notFound();

  const allowed =
    row.deleted_at === null &&
    canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);

  if (!allowed) {
    return (
      <>
        <AdminHeader eyebrow="Program Kerja" title="Tidak dapat mengubah program" />
        <Panel className="p-6">
          <p className="text-sm leading-relaxed text-muted">
            {row.deleted_at
              ? "Program ini sudah dihapus dan berada di arsip."
              : "Anda tidak memiliki izin untuk mengubah program ini. Program yang sudah dipublikasikan atau milik pengguna lain hanya dapat diubah oleh Admin."}
          </p>
          <Link
            href="/admin/program-kerja"
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-cream"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke daftar program
          </Link>
        </Panel>
      </>
    );
  }

  return (
    <>
      <AdminHeader eyebrow="Program Kerja" title="Edit program kerja" description={`Mengubah: ${row.title}`} />
      <ProgramForm
        role={profile.role}
        periods={(periods ?? []) as Array<{ id: string; label: string }>}
        initial={{
          id: row.id,
          title: row.title,
          description: row.description ?? "",
          schedule_label: row.schedule_label ?? "",
          start_date: row.start_date ?? "",
          end_date: row.end_date ?? "",
          period_id: row.period_id ?? "",
          program_status: row.program_status,
          publish_status: row.publish_status,
          is_featured: row.is_featured,
          sort_order: row.sort_order,
        }}
      />
    </>
  );
}
