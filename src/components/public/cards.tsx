import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Images, MapPin } from "lucide-react";
import { ActivityStatusBadge } from "@/components/ui/Badge";
import { formatDate, formatDateShort } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type {
  PublicAlbum,
  PublicEvent,
  PublicNews,
} from "@/lib/queries/public";

function CoverFallback({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center justify-center bg-forest-soft", className)}
      aria-hidden="true"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-xl border border-ink/10 bg-paper">
        <Image src="/images/logo-hima.png" alt="" width={120} height={120} className="h-11 w-11 object-contain" />
      </span>
    </div>
  );
}

export function NewsCard({ article }: { article: PublicNews }) {
  return (
    <article className="card-pop group flex h-full flex-col overflow-hidden">
      <Link href={`/berita/${article.slug}`} className="flex h-full flex-col focus-visible:outline-offset-4">
        <div className="relative m-2 mb-0 aspect-[16/10] overflow-hidden rounded-[0.9rem] bg-forest-soft">
          {article.cover_url ? (
            <Image
              src={article.cover_url}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <CoverFallback className="h-full w-full" />
          )}
          {article.category ? (
            <span className="absolute left-3 top-3 rounded-full border border-ink/10 bg-sun px-3 py-1 text-[11px] font-bold leading-none text-ink">
              {article.category.name}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-5 pt-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-muted">
            <time dateTime={article.published_at ?? article.created_at}>
              {formatDateShort(article.published_at ?? article.created_at)}
            </time>
            {article.author?.full_name ? (
              <>
                <span className="h-1 w-1 rounded-full bg-forest/40" aria-hidden="true" />
                <span>{article.author.full_name}</span>
              </>
            ) : null}
          </div>
          <h3 className="mt-2.5 font-display text-[1.45rem] leading-[1.15] text-ink transition-colors group-hover:text-forest">
            {article.title}
          </h3>
          {article.excerpt ? (
            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">{article.excerpt}</p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold text-forest">
            Baca selengkapnya
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-soft transition-colors group-hover:bg-sun">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}

export function EventCard({ event }: { event: PublicEvent }) {
  const start = new Date(event.start_at);
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", timeZone: "Asia/Jakarta" }).format(start);
  const month = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" })
    .format(start)
    .toUpperCase();
  const year = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" }).format(start);

  return (
    <article className="card-pop group h-full p-4 sm:p-5">
      <Link
        href={`/kegiatan/${event.slug}`}
        className="grid h-full gap-5 sm:grid-cols-[auto_1fr] focus-visible:outline-offset-4"
      >
        <div className="flex h-24 w-24 shrink-0 -rotate-2 flex-col items-center justify-center rounded-2xl bg-forest text-cream transition-transform duration-300 group-hover:rotate-0">
          <span className="font-display text-5xl leading-none">{day}</span>
          <span className="mt-1 text-[10px] font-bold tracking-[0.08em] text-sun">
            {month} {year}
          </span>
        </div>
        <div className="min-w-0">
          <ActivityStatusBadge status={event.event_status} />
          <h3 className="mt-2.5 font-display text-2xl leading-[1.15] text-ink transition-colors group-hover:text-forest">
            {event.title}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-forest" aria-hidden="true" />
              <time dateTime={event.start_at}>
                {formatDate(event.start_at, { hour: "2-digit", minute: "2-digit" })}
              </time>
            </span>
            {event.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-forest" aria-hidden="true" />
                {event.location}
              </span>
            ) : null}
          </div>
          {event.description ? (
            <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">{event.description}</p>
          ) : null}
          <span className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-bold text-forest">
            Detail kegiatan
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </article>
  );
}

/** Kartu album bergaya polaroid: miring halus, tegak saat disentuh/di-hover. */
export function AlbumCard({
  album,
  tilt = "none",
}: {
  album: PublicAlbum;
  tilt?: "left" | "right" | "none";
}) {
  const tiltClass = tilt === "left" ? "-rotate-1" : tilt === "right" ? "rotate-1" : "";
  return (
    <article className={cn("card-pop group h-full p-2.5", tiltClass)}>
      <Link href={`/galeri/${album.slug}`} className="block focus-visible:outline-offset-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[0.85rem] bg-forest-soft">
          {album.preview_url ? (
            <Image
              src={album.preview_url}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <CoverFallback className="h-full w-full" />
          )}
        </div>
        <div className="flex items-center justify-between gap-3 px-2 pb-2 pt-3.5">
          <div className="min-w-0">
            <h3 className="font-display text-xl leading-[1.15] text-ink transition-colors group-hover:text-forest">
              {album.title}
            </h3>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <Images className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
              {album.item_count} media
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-soft text-forest transition-colors group-hover:bg-sun group-hover:text-ink">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
