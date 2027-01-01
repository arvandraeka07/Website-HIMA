import { getSupabaseConfig } from "@/lib/supabase/config";

export const MEDIA_BUCKET = "media";
export const PUBLIC_DOCUMENTS_BUCKET = "documents";
export const PRIVATE_DOCUMENTS_BUCKET = "private-documents";

export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_DOCUMENT_SIZE_MB = 25;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export function isAllowedImageType(type: string): boolean {
  return IMAGE_TYPES.includes(type);
}

export function isAllowedDocumentType(type: string, fileName: string): boolean {
  if (DOCUMENT_TYPES.includes(type)) return true;
  return /\.(pdf|docx?|xlsx?)$/i.test(fileName);
}

export function sanitizeFileName(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[^\w.\-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return base.slice(-80) || "berkas";
}

/** Path objek di bucket media, mis. "berita/2027/ab12-cover.jpg". */
export function buildMediaPath(folder: string, file: File): string {
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "umum";
  const now = new Date();
  const unique =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${safeFolder}/${now.getFullYear()}/${unique}-${sanitizeFileName(file.name)}`;
}

export function buildDocumentPath(bucket: string, file: File): string {
  const now = new Date();
  const unique =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${bucket}/${now.getFullYear()}/${unique}-${sanitizeFileName(file.name)}`;
}

/**
 * URL unduhan untuk dokumen.
 *  - "public:/path" → file statis yang dibundel di folder public aplikasi
 *  - "http(s)://..." → URL eksternal apa adanya
 *  - path lain → objek di bucket Supabase `documents` (publik)
 */
export function getPublicDocumentUrl(filePath: string): string {
  if (filePath.startsWith("public:")) return filePath.slice("public:".length);
  if (/^https?:\/\//i.test(filePath)) return filePath;

  const { url, configured } = getSupabaseConfig();
  if (!configured) return "#";
  const encoded = filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${url.replace(/\/+$/, "")}/storage/v1/object/public/${PUBLIC_DOCUMENTS_BUCKET}/${encoded}`;
}

/** Staf dapat mengelola dokumen privat; editor tidak. */
export function canAccessPrivateDocuments(role: string): boolean {
  return role === "admin" || role === "super_admin";
}
