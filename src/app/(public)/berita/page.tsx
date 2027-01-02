import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { NewsCard } from "@/components/public/cards";
import { SITE } from "@/lib/constants";
import {
  getNewsCategories,
  getPublishedNews,
} from "@/lib/queries/public";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Berita",
  description:
    "Berita, pengumuman, dan kabar terbaru dari Himpunan Mahasiswa ITB AAS Indonesia.",
  path: "/berita",
});

export const revalidate = 60;

interface BeritaSearchParams {
  page?: string;
  kategori?: string;
  q?: string;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return (value[0] ?? "").trim();
  return (value ?? "").trim();
}

function buildHref(params: { page?: number; kategori?: string; q?: string }): string {
  const query = new URLSearchParams();
  if (params.kategori) query.set("kategori", params.kategori);
  if (params.q) query.set("q", params.q);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  const suffix = query.toString();
  return suffix ? `/berita?${suffix}` : "/berita";
}

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<BeritaSearchParams>;
}) {
  const sp = await searchParams;
  const activeCategory = firstParam(sp.kategori);
  const query = firstParam(sp.q);
  const parsedPage = Number(firstParam(sp.page));
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? Math.trunc(parsedPage) : 1;

  const [categories, result] = await Promise.all([
    getNewsCategories(),
    getPublishedNews({
      page,
      perPage: 6,
      categorySlug: activeCategory || null,
      query: query || null,
    }),
  ]);

  const hasFilter = Boolean(activeCategory || query);
  const showFilters = result.total > 0 || hasFilter;

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex min-h-[44px] items-center rounded-full border px-4 text-xs font-bold leading-none transition-colors",
      active
        ? "border-forest bg-forest text-cream"
        : "border-line bg-paper text-forest hover:border-forest/40 hover:bg-forest-soft",
    );

  return (
    <>
      <PageHeader
        eyebrow="Berita"
        title="Kabar dari HIMA."
        description="Informasi resmi, pengumuman, dan liputan kegiatan Himpunan Mahasiswa ITB AAS Indonesia."
      />

      <section className="bg-paper py-12 sm:py-16">
        <div className="container-editorial">
          {showFilters ? (
            <>
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <form
                  action="/berita"
                  method="get"
                  role="search"
                  className="flex w-full max-w-md gap-2 rounded-full border border-line bg-mist p-1.5"
                >
                  <label htmlFor="berita-search" className="sr-only">
                    Cari berita
                  </label>
                  <input
                    id="berita-search"
                    type="search"
                    name="q"
                    defaultValue={query}
                    placeholder="Cari judul atau ringkasan berita…"
                    className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-ink placeholder:text-muted focus:outline-none"
                  />
                  {activeCategory ? <input type="hidden" name="kategori" value={activeCategory} /> : null}
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-forest px-4 py-2.5 text-sm font-bold text-cream transition-colors hover:bg-forest-deep"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    Cari
                  </button>
                </form>

                <nav aria-label="Filter kategori berita" className="flex flex-wrap items-center gap-2">
                  <Link
                    href={buildHref({ q: query || undefined })}
                    aria-current={!activeCategory ? "page" : undefined}
                    className={chipClass(!activeCategory)}
                  >
                    Semua
                  </Link>
                  {categories.map((category) => {
                    const active = activeCategory === category.slug;
                    return (
                      <Link
                        key={category.id}
                        href={buildHref({ kategori: category.slug, q: query || undefined })}
                        aria-current={active ? "page" : undefined}
                        className={chipClass(active)}
                      >
                        {category.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted" aria-live="polite">
                  {result.total > 0
                    ? `Menampilkan ${result.total} berita${query ? ` untuk “${query}”` : ""}${activeCategory ? ` dalam kategori ${categories.find((c) => c.slug === activeCategory)?.name ?? activeCategory}` : ""}.`
                    : "Tidak ada berita yang ditemukan."}
                </p>
                {hasFilter ? (
                  <Link
                    href="/berita"
                    className="inline-flex min-h-[44px] items-center text-sm font-bold text-forest underline decoration-sun decoration-2 underline-offset-4 hover:text-forest-deep"
                  >
                    Hapus filter
                  </Link>
                ) : null}
              </div>
            </>
          ) : null}

          {result.items.length > 0 ? (
            <>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {result.items.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
              <Pagination
                className="mt-12"
                page={result.page}
                totalPages={result.totalPages}
                makeHref={(target) =>
                  buildHref({
                    page: target,
                    kategori: activeCategory || undefined,
                    q: query || undefined,
                  })
                }
              />
            </>
          ) : (
            <div className={showFilters ? "mt-8" : undefined}>
              {hasFilter ? (
                <EmptyState
                  title="Tidak ada berita yang cocok."
                  description="Coba kata kunci lain atau pilih kategori yang berbeda."
                  action={
                    <Link href="/berita" className="btn-pop">
                      Lihat semua berita
                    </Link>
                  }
                />
              ) : (
                <EmptyState
                  title="Mading masih kosong. Kabar pertama segera ditempel."
                  description="Sementara itu, intip keseruan HIMA lewat Instagram resmi kami."
                  action={
                    <a
                      href={SITE.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pop"
                    >
                      Kunjungi Instagram HIMA
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  }
                />
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
