import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canEditOwnedContent } from "@/lib/permissions";
import { isoToJakartaLocal } from "@/lib/form";
import type { ContentStatus } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { NewsForm } from "../NewsForm";

export const metadata: Metadata = { title: "Edit Berita" };

interface NewsRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_url: string | null;
  category_id: string | null;
  author_id: string | null;
  status: ContentStatus;
  is_featured: boolean;
  published_at: string | null;
  deleted_at: string | null;
}

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const [{ data: row }, { data: categories }] = await Promise.all([
    supabase
      .from("news")
      .select(
        "id, title, slug, excerpt, content, cover_url, category_id, author_id, status, is_featured, published_at, deleted_at",
      )
      .eq("id", id)
      .maybeSingle<NewsRecord>(),
    supabase
      .from("news_categories")
      .select("id, name")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  if (!row) notFound();

  const allowed =
    row.deleted_at === null &&
    canEditOwnedContent(profile.role, row.status, row.author_id === profile.id);

  if (!allowed) {
    return (
      <>
        <AdminHeader eyebrow="Berita" title="Tidak dapat mengubah berita" />
        <Panel className="p-6">
          <p className="text-sm leading-relaxed text-muted">
            {row.deleted_at
              ? "Berita ini sudah dihapus dan berada di arsip."
              : "Anda tidak memiliki izin untuk mengubah berita ini. Berita yang sudah dipublikasikan atau milik pengguna lain hanya dapat diubah oleh Admin."}
          </p>
          <Link
            href="/admin/berita"
            className="mt-5 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-cream"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke daftar berita
          </Link>
        </Panel>
      </>
    );
  }

  return (
    <>
      <AdminHeader eyebrow="Berita" title="Edit berita" description={`Mengubah: ${row.title}`} />
      <NewsForm
        role={profile.role}
        categories={(categories ?? []) as Array<{ id: string; name: string }>}
        initial={{
          id: row.id,
          title: row.title,
          slug: row.slug,
          excerpt: row.excerpt ?? "",
          content: row.content,
          cover_url: row.cover_url ?? "",
          category_id: row.category_id ?? "",
          status: row.status,
          is_featured: row.is_featured,
          published_at: isoToJakartaLocal(row.published_at),
        }}
      />
    </>
  );
}
