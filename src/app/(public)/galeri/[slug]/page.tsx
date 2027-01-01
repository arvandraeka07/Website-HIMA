import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Images } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { getAlbumBySlug } from "@/lib/queries/public";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

interface AlbumPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: AlbumPageProps): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);
  if (!album) return { title: "Album tidak ditemukan" };
  return {
    title: `Galeri: ${album.title}`,
    description: album.description ?? `Dokumentasi kegiatan ${album.title} — HIMA ITB AAS Indonesia.`,
    alternates: { canonical: `/galeri/${album.slug}` },
  };
}

export default async function AlbumDetailPage({ params }: AlbumPageProps) {
  const { slug } = await params;
  const album = await getAlbumBySlug(slug);
  if (!album) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Galeri"
        title={album.title}
        description={album.description ?? undefined}
      >
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-semibold text-ink-soft">
          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper px-3.5 text-ink-soft">
            <Images className="h-4 w-4 text-forest" aria-hidden="true" />
            {album.items.length} media
          </span>
          <Link
            href="/galeri"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-paper px-3.5 text-ink-soft transition-colors hover:border-forest/30 hover:bg-forest-soft"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Semua album
          </Link>
        </div>
      </PageHeader>

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {album.items.length > 0 ? (
            <>
              <GalleryGrid items={album.items} albumTitle={album.title} />
              <p className="mt-8 inline-flex rounded-full bg-forest-soft px-3.5 py-1.5 text-xs font-semibold text-forest">
                Diperbarui {formatDate(new Date().toISOString())}
              </p>
            </>
          ) : (
            <EmptyState
              title="Album ini belum memiliki media."
              description="Foto dan video dokumentasi akan segera ditambahkan oleh pengurus."
              action={
                <Link href="/galeri" className="btn-pop">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Kembali ke galeri
                </Link>
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
