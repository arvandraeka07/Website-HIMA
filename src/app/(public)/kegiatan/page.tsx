import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { EventCard } from "@/components/public/cards";
import { getPublishedEvents } from "@/lib/queries/public";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kegiatan",
  description:
    "Agenda, acara, dan kegiatan Himpunan Mahasiswa ITB AAS Indonesia.",
};

export const revalidate = 60;

type EventFilter = "all" | "upcoming" | "past";

interface KegiatanSearchParams {
  page?: string;
  filter?: string;
}

function parseFilter(value: string | string[] | undefined): EventFilter {
  const first = Array.isArray(value) ? value[0] : value;
  return first === "upcoming" || first === "past" ? first : "all";
}

function buildHref(filter: EventFilter, page = 1): string {
  const query = new URLSearchParams();
  if (filter !== "all") query.set("filter", filter);
  if (page > 1) query.set("page", String(page));
  const suffix = query.toString();
  return suffix ? `/kegiatan?${suffix}` : "/kegiatan";
}

const TABS: Array<{ key: EventFilter; label: string }> = [
  { key: "all", label: "Semua kegiatan" },
  { key: "upcoming", label: "Akan datang" },
  { key: "past", label: "Sudah lewat" },
];

export default async function KegiatanPage({
  searchParams,
}: {
  searchParams: Promise<KegiatanSearchParams>;
}) {
  const sp = await searchParams;
  const filter = parseFilter(sp.filter);
  const rawPage = Array.isArray(sp.page) ? sp.page[0] : sp.page;
  const parsedPage = Number(rawPage);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.trunc(parsedPage) : 1;

  const result = await getPublishedEvents({ filter, page, perPage: 6 });

  return (
    <>
      <PageHeader
        eyebrow="Kegiatan"
        title={
          <>
            Agenda & <em className="highlight">kegiatan.</em>
          </>
        }
        description="Jadwal acara, program, dan kegiatan Himpunan Mahasiswa ITB AAS Indonesia."
      />

      <section className="bg-paper py-12 sm:py-16">
        <div className="container-editorial">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Filter waktu kegiatan" className="flex flex-wrap items-center gap-2">
              {TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={buildHref(tab.key)}
                  aria-current={filter === tab.key ? "page" : undefined}
                  className={cn(
                    "rounded-full border-2 px-4 py-2 text-xs font-bold leading-none transition-colors",
                    filter === tab.key
                      ? "border-ink bg-forest text-cream"
                      : "border-ink/10 bg-paper text-forest hover:border-forest/30 hover:bg-forest-soft",
                  )}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
            <p className="text-sm text-muted" aria-live="polite">
              {result.total > 0 ? `${result.total} kegiatan ditemukan.` : "Belum ada kegiatan."}
            </p>
          </div>

          {result.items.length > 0 ? (
            <>
              <div className="mt-8 grid gap-5 lg:grid-cols-2">
                {result.items.map((event, index) => (
                  <Reveal key={event.id} delay={Math.min(index, 4) * 0.05} className="h-full">
                    <EventCard event={event} />
                  </Reveal>
                ))}
              </div>
              <Pagination
                className="mt-12"
                page={result.page}
                totalPages={result.totalPages}
                makeHref={(target) => buildHref(filter, target)}
              />
            </>
          ) : (
            <div className="mt-8">
              <EmptyState
                title={
                  filter === "upcoming"
                    ? "Belum ada kegiatan mendatang."
                    : filter === "past"
                      ? "Belum ada kegiatan yang telah lewat."
                      : "Belum ada kegiatan yang dipublikasikan."
                }
                description="Kegiatan HIMA yang telah dipublikasikan oleh pengurus akan tampil di halaman ini."
                action={
                  <Link href="/program-kerja" className="btn-pop">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    Lihat program kerja 2027
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
