import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Images, MapPin, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ActivityStatusBadge } from "@/components/ui/Badge";
import { AlbumCard } from "@/components/public/cards";
import { Markdown } from "@/components/public/Markdown";
import {
  getAlbumsByEvent,
  getEventBySlug,
} from "@/lib/queries/public";
import { formatDateRange, stripMarkdown } from "@/lib/utils";

export const revalidate = 60;

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Kegiatan tidak ditemukan" };

  const description = event.description
    ? stripMarkdown(event.description).slice(0, 160)
    : `${event.title} — kegiatan HIMA ITB AAS Indonesia.`;
  return {
    title: event.title,
    description,
    alternates: { canonical: `/kegiatan/${event.slug}` },
    openGraph: {
      type: "article",
      title: event.title,
      description,
      images: event.cover_url ? [{ url: event.cover_url }] : undefined,
    },
  };
}

export default async function KegiatanDetailPage({ params }: EventPageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const albums = await getAlbumsByEvent(event.id);

  return (
    <>
      <PageHeader eyebrow="Kegiatan" title={event.title}>
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-ink-soft/80">
          <ActivityStatusBadge status={event.event_status} />
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-paper px-3.5 py-2">
            <CalendarDays className="h-4 w-4 text-forest" aria-hidden="true" />
            {formatDateRange(event.start_at, event.end_at)}
          </span>
          {event.location ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-paper px-3.5 py-2">
              <MapPin className="h-4 w-4 text-forest" aria-hidden="true" />
              {event.location}
            </span>
          ) : null}
        </div>
      </PageHeader>

      <section className="bg-paper py-12 sm:py-16">
        <div className="container-editorial">
          {event.cover_url ? (
            <div className="relative mb-12 aspect-[16/9] max-h-[560px] w-full overflow-hidden rounded-[2rem] border-2 border-ink/10 bg-forest-soft shadow-[6px_8px_0_0_rgba(58,90,64,0.16)]">
              <Image
                src={event.cover_url}
                alt={`Sampul kegiatan: ${event.title}`}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {event.description ? (
                <Markdown content={event.description} />
              ) : (
                <p className="text-[15px] leading-relaxed text-muted">
                  Deskripsi lengkap kegiatan ini belum tersedia. Informasi terbaru dapat diikuti melalui
                  kanal resmi HIMA.
                </p>
              )}

              <div className="mt-12 border-t-2 border-dashed border-line pt-8">
                <Link href="/kegiatan" className="btn-soft">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Kembali ke daftar kegiatan
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/70 p-6 lg:sticky lg:top-28">
                <h2 className="inline-flex rounded-full border-2 border-ink/10 bg-paper px-3.5 py-1.5 text-xs font-bold text-forest">
                  Informasi kegiatan
                </h2>
                <dl className="mt-5 space-y-4">
                  <div>
                    <dt className="text-xs font-bold text-forest">Status</dt>
                    <dd className="mt-1.5">
                      <ActivityStatusBadge status={event.event_status} />
                    </dd>
                  </div>
                  <div className="border-t-2 border-dashed border-forest/15 pt-4">
                    <dt className="flex items-center gap-2 text-xs font-bold text-forest">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Waktu
                    </dt>
                    <dd className="mt-1.5 text-[15px] leading-relaxed text-ink">
                      {formatDateRange(event.start_at, event.end_at)}
                    </dd>
                  </div>
                  {event.location ? (
                    <div className="border-t-2 border-dashed border-forest/15 pt-4">
                      <dt className="flex items-center gap-2 text-xs font-bold text-forest">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        Lokasi
                      </dt>
                      <dd className="mt-1.5 text-[15px] leading-relaxed text-ink">{event.location}</dd>
                    </div>
                  ) : null}
                  {event.pic_name ? (
                    <div className="border-t-2 border-dashed border-forest/15 pt-4">
                      <dt className="flex items-center gap-2 text-xs font-bold text-forest">
                        <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                        Penanggung jawab
                      </dt>
                      <dd className="mt-1.5 text-[15px] leading-relaxed text-ink">{event.pic_name}</dd>
                    </div>
                  ) : null}
                </dl>
                <div className="mt-6 border-t-2 border-dashed border-forest/15 pt-5">
                  <Link
                    href="/galeri"
                    className="inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-forest-deep"
                  >
                    <Images className="h-4 w-4" aria-hidden="true" />
                    Lihat galeri kegiatan
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {albums.length > 0 ? (
            <div className="mt-20 border-t-2 border-dashed border-line pt-12">
              <Reveal>
                <p className="eyebrow inline-flex rounded-full bg-forest-soft px-3 py-1.5 text-forest">
                  Dokumentasi
                </p>
                <h2 className="mt-4 font-display text-4xl leading-[1.04] text-ink">Galeri kegiatan ini</h2>
              </Reveal>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {albums.map((album, index) => (
                  <Reveal key={album.id} delay={index * 0.06} className="h-full">
                    <AlbumCard album={album} />
                  </Reveal>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
