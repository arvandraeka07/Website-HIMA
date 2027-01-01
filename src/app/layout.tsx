import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SITE } from "@/lib/constants";
import { getSiteUrl } from "@/lib/supabase/config";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  // Hanya dipakai untuk kode/label kecil; jangan berebut bandwidth dengan font utama.
  preload: false,
});

const siteUrl = getSiteUrl();
const shareImage = `${siteUrl}/images/logo-hima.png`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — Portal Resmi`,
    template: `%s | ${SITE.shortName}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  keywords: [
    "HIMA ITB AAS",
    "Himpunan Mahasiswa ITB AAS Indonesia",
    "ITB AAS Indonesia",
    "HIMA",
    "organisasi mahasiswa",
    "Kartasura",
    "Sukoharjo",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: SITE.name,
    title: `${SITE.name} — Portal Resmi`,
    description: SITE.description,
    images: [{ url: shareImage, width: 640, height: 640, alt: `Lambang ${SITE.name}` }],
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} — Portal Resmi`,
    description: SITE.description,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#3a5a40",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${bricolage.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
