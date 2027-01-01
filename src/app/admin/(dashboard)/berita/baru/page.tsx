import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminHeader } from "@/components/admin/ui";
import { NewsForm } from "../NewsForm";

export const metadata: Metadata = { title: "Tulis Berita" };
export const dynamic = "force-dynamic";

export default async function NewNewsPage() {
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();

  const { data } = supabase
    ? await supabase
        .from("news_categories")
        .select("id, name")
        .is("deleted_at", null)
        .order("name", { ascending: true })
    : { data: [] };

  return (
    <>
      <AdminHeader
        eyebrow="Berita"
        title="Tulis berita baru"
        description="Isi judul, ringkasan, dan isi berita. Gunakan Markdown sederhana untuk format teks."
      />
      <NewsForm
        role={profile.role}
        categories={(data ?? []) as Array<{ id: string; name: string }>}
        initial={{
          title: "",
          slug: "",
          excerpt: "",
          content: "",
          cover_url: "",
          category_id: "",
          status: "draft",
          is_featured: false,
          published_at: "",
        }}
      />
    </>
  );
}
