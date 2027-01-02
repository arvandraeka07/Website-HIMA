import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { getSiteUrl } from "@/lib/supabase/config";

const shareImage = `${getSiteUrl()}/images/logo-hima.png`;

/** Metadata halaman publik: judul sosial, deskripsi, dan canonical mengikuti rute. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const socialTitle = `${title} | ${SITE.shortName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: SITE.name,
      url: path,
      title: socialTitle,
      description,
      images: [{ url: shareImage, width: 640, height: 640, alt: `Lambang ${SITE.name}` }],
    },
    twitter: {
      card: "summary",
      title: socialTitle,
      description,
      images: [shareImage],
    },
  };
}
