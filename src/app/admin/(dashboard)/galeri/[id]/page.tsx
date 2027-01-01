import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canEditOwnedContent } from "@/lib/permissions";
import type { ContentStatus, MediaType } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { AlbumForm } from "../AlbumForm";
import { GalleryItemsManager } from "../GalleryItemsManager";

export const metadata: Metadata = { title: "Kelola Album" };
export const dynamic = "force-dynamic";

interface AlbumRecord {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_id: string | null;
  cover_url: string | null;
  publish_status: ContentStatus;
  created_by: string | null;
  deleted_at: string | null;
}

interface ItemRecord {
  id: string;
  media_type: MediaType;
  caption: string | null;
  alt_text: string | null;
  media_url: string | null;
  youtube_url: string | null;
  sort_order: number;
  publish_status: ContentStatus;
  created_by: string | null;
  deleted_at: string | null;
}

export default async function EditAlbumPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pesan?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const profile = await requireStaff();
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const [{ data: row }, { data: events }, { data: items }] = await Promise.all([
    supabase
      .from("gallery_albums")
      .select(
        "id, title, slug, description, event_id, cover_url, publish_status, created_by, deleted_at",
      )
      .eq("id", id)
      .maybeSingle<AlbumRecord>(),
    supabase
      .from("events")
      .select("id, title")
      .is("deleted_at", null)
      .order("start_at", { ascending: false })
      .limit(100),
    supabase
      .from("gallery_items")
      .select(
        "id, media_type, caption, alt_text, media_url, youtube_url, sort_order, publish_status, created_by, deleted_at",
      )
      .eq("album_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (!row) notFound();

  const editable =
    row.deleted_at === null &&
    canEditOwnedContent(profile.role, row.publish_status, row.created_by === profile.id);

  const itemRows = ((items ?? []) as ItemRecord[]).filter(
    (item) =>
      item.deleted_at === null ||
      item.created_by === profile.id ||
      profile.role === "admin" ||
      profile.role === "super_admin",
  );

  return (
    <>
      <AdminHeader
        eyebrow="Galeri"
        title={row.title || "Kelola album"}
        description="Perbarui informasi album dan kelola media di dalamnya."
        actions={
          <Link
            href="/admin/galeri"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Semua album
          </Link>
        }
      />

      {sp.pesan === "disimpan" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Album berhasil disimpan.
        </div>
      ) : null}

      {row.deleted_at ? (
        <Panel className="mb-6 p-5 text-sm text-muted">
          Album ini sudah dihapus dan berada di arsip. Pulihkan dari daftar galeri untuk mengubahnya.
        </Panel>
      ) : editable ? (
        <AlbumForm
          role={profile.role}
          events={(events ?? []) as Array<{ id: string; title: string }>}
          initial={{
            id: row.id,
            title: row.title,
            slug: row.slug,
            description: row.description ?? "",
            event_id: row.event_id ?? "",
            cover_url: row.cover_url ?? "",
            publish_status: row.publish_status,
          }}
        />
      ) : (
        <Panel className="mb-6 p-5 text-sm leading-relaxed text-muted">
          Anda tidak dapat mengubah informasi album ini karena sudah dipublikasikan atau milik
          pengguna lain. Anda tetap dapat menambahkan media baru selama album belum dihapus.
        </Panel>
      )}

      {row.deleted_at === null ? (
        <div className="mt-10">
          <GalleryItemsManager
            albumId={row.id}
            role={profile.role}
            profileId={profile.id}
            items={itemRows}
          />
        </div>
      ) : null}
    </>
  );
}
