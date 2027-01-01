"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { PublicGalleryItem } from "@/lib/queries/public";
import { youtubeId } from "@/lib/utils";

interface GalleryGridProps {
  items: PublicGalleryItem[];
  albumTitle: string;
}

export function GalleryGrid({ items, albumTitle }: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : items[activeIndex];
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const next = useCallback(
    () => setActiveIndex((index) => (index === null ? null : (index + 1) % items.length)),
    [items.length],
  );
  const previous = useCallback(
    () =>
      setActiveIndex((index) => (index === null ? null : (index - 1 + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, close, next, previous]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  // Geser horizontal untuk pindah media; geser vertikal diabaikan agar scroll tetap wajar.
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || items.length < 2) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) next();
    else previous();
  };

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => {
          const videoId = item.media_type === "youtube" ? youtubeId(item.youtube_url) : null;
          const label = item.caption ?? item.alt_text ?? `${albumTitle} — media ${index + 1}`;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className="group block w-full rounded-[4px] border border-line bg-paper p-2.5 pb-3 text-left shadow-[0_12px_24px_-20px_rgba(31,42,34,0.5)] transition-all duration-200 hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_18px_28px_-20px_rgba(31,42,34,0.55)] focus-visible:outline-offset-4"
                aria-label={`Buka media: ${label}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] bg-forest-soft">
                  {item.media_type === "image" && item.media_url ? (
                    <Image
                      src={item.media_url}
                      alt={item.alt_text ?? label}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : videoId ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                        alt={label}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-forest-deep/30">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink/15 bg-sun text-ink transition-transform duration-300 group-hover:scale-110">
                          <Play className="ml-1 h-6 w-6" aria-hidden="true" fill="currentColor" />
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-forest text-xs text-cream/80">
                      Media tidak tersedia
                    </span>
                  )}
                </div>
                {item.caption ? (
                  <p className="px-1 pt-3 text-sm leading-relaxed text-ink-soft">{item.caption}</p>
                ) : (
                  <div className="p-1" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Penampil media: ${albumTitle}`}
          className="on-dark fixed inset-0 z-[70] flex flex-col bg-forest-deep/97 text-cream backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-4 border-b-2 border-cream/15 px-4 py-3 sm:px-6">
            <p className="text-sm font-semibold text-cream/80">
              {albumTitle} — {(activeIndex ?? 0) + 1} / {items.length}
              {items.length > 1 ? (
                <span className="ml-2 hidden text-xs font-medium text-cream/65 sm:inline">
                  Geser atau pakai tombol panah
                </span>
              ) : null}
            </p>
            <button
              type="button"
              onClick={close}
              autoFocus
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-cream/25 transition-colors hover:bg-cream hover:text-forest"
              aria-label="Tutup penampil media"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex flex-1 touch-pan-y items-center justify-center overflow-hidden p-4 sm:p-8"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {items.length > 1 ? (
              <button
                type="button"
                onClick={previous}
                aria-label="Media sebelumnya"
                className="absolute left-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-cream/25 bg-forest-deep/70 transition-colors hover:bg-cream hover:text-forest sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}

            <div className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4">
              {active.media_type === "image" && active.media_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={active.media_url}
                  alt={active.alt_text ?? active.caption ?? albumTitle}
                  className="max-h-[72vh] w-auto max-w-full rounded-2xl border-2 border-cream/15 object-contain"
                />
              ) : active.media_type === "youtube" && youtubeId(active.youtube_url) ? (
                <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border-2 border-cream/15 bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId(active.youtube_url)}?autoplay=1&rel=0`}
                    title={active.caption ?? albumTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              ) : null}
              {active.caption ? (
                <p className="max-w-2xl rounded-full bg-cream/10 px-4 py-1.5 text-center text-sm leading-relaxed text-cream/85">
                  {active.caption}
                </p>
              ) : null}
            </div>

            {items.length > 1 ? (
              <button
                type="button"
                onClick={next}
                aria-label="Media berikutnya"
                className="absolute right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-cream/25 bg-forest-deep/70 transition-colors hover:bg-cream hover:text-forest sm:right-6"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
