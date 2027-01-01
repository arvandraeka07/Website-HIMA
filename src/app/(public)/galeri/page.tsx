import type { Metadata } from "next";
import { Images } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { AlbumCard } from "@/components/public/cards";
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
        title={
          <>
            Jejak <em className="highlight">kegiatan.</em>
          </>
        }
        description="Dokumentasi kegiatan, program kerja, dan momen kebersamaan Himpunan Mahasiswa ITB AAS Indonesia."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="rounded-full border-2 border-ink/10 bg-forest-soft px-4 py-2 text-sm font-semibold text-forest">
              {albums.length > 0
                ? `${albums.length} album terdokumentasi.`
                : "Album dokumentasi belum tersedia."}
            </p>
            <p className="eyebrow flex items-center gap-2 text-forest">
              <Images className="h-4 w-4" aria-hidden="true" />
              Dokumentasi resmi HIMA
            </p>
          </div>

          {albums.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {albums.map((album, index) => (
                <Reveal key={album.id} delay={Math.min(index, 4) * 0.05} className="h-full">
                  <AlbumCard album={album} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Belum ada album galeri."
                description="Dokumentasi kegiatan HIMA akan segera ditampilkan di halaman ini setelah diunggah oleh pengurus."
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
