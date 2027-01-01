import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canEditOwnedContent } from "@/lib/permissions";
import { isoToJakartaLocal } from "@/lib/form";
import type { ActivityStatus, ContentStatus } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { EventForm } from "../EventForm";

export const metadata: Metadata = { title: "Edit Kegiatan" };

interface EventRecord {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  location: string | null;
  start_at: string;
  end_at: string | null;
  event_status: ActivityStatus;
  publish_status: ContentStatus;
  pic_name: string | null;
  created_by: string | null;
  deleted_at: string | null;
}

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: row } = await supabase
    .from("events")
    .select(
      "id, title, slug, description, cover_url, location, start_at, end_at, event_status, publish_status, pic_name, created_by, deleted_at",
    )
    .eq("id", id)
    .maybeSingle<EventRecord>();

  if (!row) notFound();

  const allowed =
    row.deleted_at === null &&
    canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);

  if (!allowed) {
    return (
      <>
        <AdminHeader eyebrow="Kegiatan" title="Tidak dapat mengubah kegiatan" />
        <Panel className="p-6">
          <p className="text-sm leading-relaxed text-muted">
            {row.deleted_at
              ? "Kegiatan ini sudah dihapus dan berada di arsip."
              : "Anda tidak memiliki izin untuk mengubah kegiatan ini. Kegiatan yang sudah dipublikasikan atau milik pengguna lain hanya dapat diubah oleh Admin."}
          </p>
          <Link
            href="/admin/kegiatan"
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-cream"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke daftar kegiatan
          </Link>
        </Panel>
      </>
    );
  }

  return (
    <>
      <AdminHeader eyebrow="Kegiatan" title="Edit kegiatan" description={`Mengubah: ${row.title}`} />
      <EventForm
        role={profile.role}
        initial={{
          id: row.id,
          title: row.title,
          slug: row.slug,
          description: row.description ?? "",
          cover_url: row.cover_url ?? "",
          location: row.location ?? "",
          start_at: isoToJakartaLocal(row.start_at),
          end_at: isoToJakartaLocal(row.end_at),
          event_status: row.event_status,
          publish_status: row.publish_status,
          pic_name: row.pic_name ?? "",
        }}
      />
    </>
  );
}
