import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Dokumen hingga 25 MB dikirim melalui Server Action (lihat MAX_DOCUMENT_SIZE_MB).
      bodySizeLimit: "30mb",
    },
  },
  images: {
    // AVIF lebih kecil untuk foto; WebP dipakai browser lama.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    // Unggahan dibatasi 1920 px, jadi tidak perlu varian raksasa.
    deviceSizes: [480, 640, 828, 1080, 1280, 1920],
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
