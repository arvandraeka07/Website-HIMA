import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { Markdown } from "@/components/public/Markdown";
import { NewsCard } from "@/components/public/cards";
import { getSiteUrl } from "@/lib/supabase/config";
import {
  getNewsBySlug,
  getRelatedNews,
  type PublicNewsDetail,
} from "@/lib/queries/public";
import { formatDate, stripMarkdown } from "@/lib/utils";

export const revalidate = 60;

interface NewsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NewsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) return { title: "Berita tidak ditemukan" };

  const description = article.excerpt ?? stripMarkdown(article.content).slice(0, 160);
  return {
    title: article.title,
    description,
    alternates: { canonical: `/berita/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      publishedTime: article.published_at ?? article.created_at,
      modifiedTime: article.updated_at,
      authors: article.author?.full_name ? [article.author.full_name] : undefined,
      images: article.cover_url ? [{ url: article.cover_url }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: article.cover_url ? [article.cover_url] : undefined,
    },
  };
}

function readingMinutes(article: PublicNewsDetail): number {
  const words = stripMarkdown(article.content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export default async function BeritaDetailPage({ params }: NewsPageProps) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) notFound();

  const related = await getRelatedNews(article.category?.id ?? null, article.id, 3);
  const shareUrl = `${getSiteUrl()}/berita/${article.slug}`;
  const shareText = encodeURIComponent(`${article.title} — ${shareUrl}`);

  return (
    <>
      <PageHeader
        eyebrow={article.category ? `Berita · ${article.category.name}` : "Berita"}
        title={article.title}
        description={article.excerpt ?? undefined}
      >
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-ink-soft/80">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-paper px-2 py-1 pr-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sun text-[11px] font-bold text-ink">
              {(article.author?.full_name ?? "HIMA")
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </span>
            {article.author?.full_name ?? "Tim HIMA"}
          </span>
          <time
            dateTime={article.published_at ?? article.created_at}
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-paper px-3.5 py-2"
          >
            {formatDate(article.published_at ?? article.created_at)}
          </time>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 bg-paper px-3.5 py-2">
            <Clock className="h-4 w-4 text-forest" aria-hidden="true" />
            {readingMinutes(article)} menit baca
          </span>
        </div>
      </PageHeader>

      <section className="bg-paper py-12 sm:py-16">
        <div className="container-editorial">
          {article.cover_url ? (
            <div className="relative mb-12 aspect-[16/9] max-h-[600px] w-full overflow-hidden rounded-[2rem] border-2 border-ink/10 bg-forest-soft shadow-[6px_8px_0_0_rgba(58,90,64,0.16)]">
              <Image
                src={article.cover_url}
                alt={`Sampul berita: ${article.title}`}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          ) : null}

          <div className="grid gap-12 lg:grid-cols-12">
            <article className="lg:col-span-8">
              <Markdown content={article.content} />
              <div className="mt-12 border-t-2 border-dashed border-line pt-8">
                <Link href="/berita" className="btn-soft">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Kembali ke daftar berita
                </Link>
              </div>
            </article>

            <aside className="lg:col-span-4">
              <div className="space-y-5 rounded-[1.75rem] border-2 border-ink/10 bg-forest-soft/70 p-6 lg:sticky lg:top-28">
                <div>
                  <p className="text-xs font-bold text-forest">Kategori</p>
                  {article.category ? (
                    <Link
                      href={`/berita?kategori=${article.category.slug}`}
                      className="mt-1.5 inline-flex rounded-full border-2 border-ink/10 bg-paper px-3.5 py-1.5 font-display text-lg leading-none text-ink transition-colors hover:bg-sun"
                    >
                      {article.category.name}
                    </Link>
                  ) : (
                    <p className="mt-1.5 inline-flex rounded-full border-2 border-ink/10 bg-paper px-3.5 py-1.5 font-display text-lg leading-none text-ink">
                      Umum
                    </p>
                  )}
                </div>
                <div className="border-t-2 border-dashed border-forest/15 pt-4">
                  <p className="text-xs font-bold text-forest">Penulis</p>
                  <p className="mt-1.5 text-[15px] font-semibold text-ink">
                    {article.author?.full_name ?? "Tim HIMA"}
                  </p>
                </div>
                <div className="border-t-2 border-dashed border-forest/15 pt-4">
                  <p className="text-xs font-bold text-forest">Dipublikasikan</p>
                  <p className="mt-1.5 text-[15px] text-ink">
                    {formatDate(article.published_at ?? article.created_at)}
                  </p>
                </div>
                <div className="border-t-2 border-dashed border-forest/15 pt-4">
                  <p className="text-xs font-bold text-forest">Bagikan</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/?text=${shareText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-cream transition-colors hover:bg-forest-deep"
                    >
                      WhatsApp
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/15 bg-paper px-4 py-2 text-xs font-bold text-ink transition-colors hover:bg-sun"
                    >
                      X
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {related.length > 0 ? (
            <div className="mt-20 border-t-2 border-dashed border-line pt-12">
              <Reveal>
                <p className="eyebrow inline-flex rounded-full bg-forest-soft px-3 py-1.5 text-forest">
                  Berita lainnya
                </p>
                <h2 className="mt-4 font-display text-4xl leading-[1.04] text-ink">Baca selanjutnya</h2>
              </Reveal>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {related.map((item, index) => (
                  <Reveal key={item.id} delay={index * 0.06} className="h-full">
                    <NewsCard article={item} />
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
