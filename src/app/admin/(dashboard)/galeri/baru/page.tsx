import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/admin/ui";
import { AlbumForm } from "../AlbumForm";

export const metadata: Metadata = { title: "Buat Album" };
export const dynamic = "force-dynamic";

export default async function NewAlbumPage() {
  const profile = await requireRole(["super_admin", "admin", "editor"]);
  const supabase = await createSupabaseServerClient();
  const { data: events } = supabase
    ? await supabase
        .from("events")
        .select("id, title")
        .is("deleted_at", null)
        .order("start_at", { ascending: false })
        .limit(100)
    : { data: [] };

  return (
    <>
      <AdminHeader
        eyebrow="Galeri"
        title="Buat album baru"
        description="Isi informasi album, lalu tambahkan foto atau video YouTube setelah album tersimpan."
      />
      <AlbumForm
        role={profile.role}
        events={(events ?? []) as Array<{ id: string; title: string }>}
        initial={{
          title: "",
          slug: "",
          description: "",
          event_id: "",
          cover_url: "",
          publish_status: "draft",
        }}
      />
    </>
  );
}
