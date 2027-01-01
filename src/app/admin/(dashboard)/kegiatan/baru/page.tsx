import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { AdminHeader } from "@/components/admin/ui";
import { EventForm } from "../EventForm";

export const metadata: Metadata = { title: "Tambah Kegiatan" };
export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const profile = await requireStaff();

  return (
    <>
      <AdminHeader
        eyebrow="Kegiatan"
        title="Tambah kegiatan"
        description="Lengkapi informasi kegiatan. Waktu menggunakan zona Asia/Jakarta (WIB)."
      />
      <EventForm
        role={profile.role}
        initial={{
          title: "",
          slug: "",
          description: "",
          cover_url: "",
          location: "",
          start_at: "",
          end_at: "",
          event_status: "planned",
          publish_status: "draft",
          pic_name: "",
        }}
      />
    </>
  );
}
