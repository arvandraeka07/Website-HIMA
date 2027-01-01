import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/supabase/config";
import { getPublicAlbums, getPublishedEvents, getPublishedNews } from "@/lib/queries/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl().replace(/\/+$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/tentang`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/struktur`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/program-kerja`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/berita`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/kegiatan`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/galeri`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/dokumen`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/kontak`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
  ];

  try {
    const [news, events, albums] = await Promise.all([
      getPublishedNews({ perPage: 24 }),
      getPublishedEvents({ filter: "all", perPage: 24 }),
      getPublicAlbums(),
    ]);

    return [
      ...staticRoutes,
      ...news.items.map((item) => ({
        url: `${base}/berita/${item.slug}`,
        lastModified: new Date(item.published_at ?? item.created_at),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...events.items.map((item) => ({
        url: `${base}/kegiatan/${item.slug}`,
        lastModified: new Date(item.start_at),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...albums.map((item) => ({
        url: `${base}/galeri/${item.slug}`,
        lastModified: new Date(item.created_at),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
