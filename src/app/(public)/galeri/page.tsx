import type { Metadata } from "next";
import { ArrowUpRight, Images } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { AlbumCard } from "@/components/public/cards";
import { SITE } from "@/lib/constants";
import { getPublicAlbums } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Dokumentasi kegiatan dan momen kebersamaan HIMA ITB AAS Indonesia.",
};

export const revalidate = 60;

export default async function GaleriPage() {
  const albums = await getPublicAlbums();

  return (
    <>
      <PageHeader
        eyebrow="Galeri"
        title="Jejak kegiatan."
        description="Dokumentasi kegiatan, program kerja, dan momen kebersamaan Himpunan Mahasiswa ITB AAS Indonesia."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {albums.length > 0 ? (
            <>
              <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-forest-soft px-4 py-2 text-sm font-semibold text-forest">
                <Images className="h-4 w-4" aria-hidden="true" />
                {albums.length} album terdokumentasi
              </p>
              <div className="mt-8 grid gap-7 px-1 sm:grid-cols-2 sm:px-2 lg:grid-cols-3">
                {albums.map((album, index) => (
                  <AlbumCard key={album.id} album={album} tilt={index % 2 === 0 ? "left" : "right"} />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="Belum ada album galeri."
              description="Dokumentasi kegiatan HIMA akan segera ditampilkan di halaman ini. Sementara itu, mampir ke Instagram resmi untuk melihat keseruannya."
              action={
                <a
                  href={SITE.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pop"
                >
                  {SITE.instagramHandle}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
