import { z } from "zod";
import { jakartaLocalToIso } from "./form";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const contentStatusSchema = z.enum(["draft", "pending_review", "published", "archived"]);
export const activityStatusSchema = z.enum(["planned", "ongoing", "completed", "cancelled"]);
export const visibilitySchema = z.enum(["public", "private"]);
export const mediaTypeSchema = z.enum(["image", "youtube"]);
export const roleNameSchema = z.enum(["super_admin", "admin", "editor"]);

export const slugField = z
  .string()
  .trim()
  .max(140, "Slug maksimal 140 karakter")
  .regex(SLUG_REGEX, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung");

const optionalUuid = z
  .string()
  .trim()
  .refine((value) => value === "" || UUID_REGEX.test(value), "Pilihan tidak valid");

const optionalUrl = z
  .string()
  .trim()
  .max(2048, "URL terlalu panjang")
  .refine(
    (value) => value === "" || /^https?:\/\/\S+$/i.test(value) || value.startsWith("/"),
    "URL harus diawali http(s):// atau /",
  );

const requiredUrl = z
  .string()
  .trim()
  .min(1, "URL wajib diisi")
  .max(2048, "URL terlalu panjang")
  .refine((value) => /^https?:\/\/\S+$/i.test(value), "URL harus diawali http(s)://");

const sortOrder = z.coerce.number().int("Urutan harus bilangan bulat").min(-9999).max(9999);

// ---------------------------------------------------------------------------
// Autentikasi
// ---------------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").max(320),
  password: z.string().min(1, "Kata sandi wajib diisi").max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").max(320),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(200),
    confirm: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirm"],
  });

// ---------------------------------------------------------------------------
// Berita
// ---------------------------------------------------------------------------
export const newsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul minimal 3 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  slug: slugField,
  excerpt: z.string().trim().max(400, "Ringkasan maksimal 400 karakter"),
  content: z
    .string()
    .trim()
    .min(1, "Isi berita wajib diisi")
    .max(80000, "Isi berita terlalu panjang"),
  cover_url: optionalUrl,
  category_id: optionalUuid,
  status: contentStatusSchema,
  is_featured: z.boolean(),
  published_at: z.string().trim(),
});

export type NewsInput = z.infer<typeof newsSchema>;

// ---------------------------------------------------------------------------
// Kegiatan
// ---------------------------------------------------------------------------
export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Nama kegiatan minimal 3 karakter")
      .max(200, "Nama kegiatan maksimal 200 karakter"),
    slug: slugField,
    description: z.string().trim().max(40000, "Deskripsi terlalu panjang"),
    cover_url: optionalUrl,
    location: z.string().trim().max(200, "Lokasi maksimal 200 karakter"),
    start_at: z.string().trim().min(1, "Waktu mulai wajib diisi"),
    end_at: z.string().trim(),
    event_status: activityStatusSchema,
    publish_status: contentStatusSchema,
    pic_name: z.string().trim().max(160, "Nama PIC maksimal 160 karakter"),
  })
  .superRefine((data, ctx) => {
    const start = jakartaLocalToIso(data.start_at);
    if (!start) {
      ctx.addIssue({ code: "custom", path: ["start_at"], message: "Waktu mulai tidak valid" });
      return;
    }
    if (data.end_at) {
      const end = jakartaLocalToIso(data.end_at);
      if (!end) {
        ctx.addIssue({ code: "custom", path: ["end_at"], message: "Waktu selesai tidak valid" });
      } else if (end < start) {
        ctx.addIssue({
          code: "custom",
          path: ["end_at"],
          message: "Waktu selesai tidak boleh lebih awal dari waktu mulai",
        });
      }
    }
  });

export type EventInput = z.infer<typeof eventSchema>;

// ---------------------------------------------------------------------------
// Program kerja
// ---------------------------------------------------------------------------
export const workProgramSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Nama program minimal 3 karakter")
      .max(200, "Nama program maksimal 200 karakter"),
    description: z.string().trim().max(20000, "Deskripsi terlalu panjang"),
    schedule_label: z.string().trim().max(120, "Label jadwal maksimal 120 karakter"),
    start_date: z.string().trim(),
    end_date: z.string().trim(),
    period_id: optionalUuid,
    program_status: activityStatusSchema,
    publish_status: contentStatusSchema,
    is_featured: z.boolean(),
    sort_order: sortOrder,
  })
  .superRefine((data, ctx) => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (data.start_date && !dateRegex.test(data.start_date)) {
      ctx.addIssue({ code: "custom", path: ["start_date"], message: "Tanggal mulai tidak valid" });
    }
    if (data.end_date && !dateRegex.test(data.end_date)) {
      ctx.addIssue({ code: "custom", path: ["end_date"], message: "Tanggal selesai tidak valid" });
    }
    if (data.start_date && data.end_date && dateRegex.test(data.start_date) && dateRegex.test(data.end_date) && data.end_date < data.start_date) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai",
      });
    }
  });

export type WorkProgramInput = z.infer<typeof workProgramSchema>;

// ---------------------------------------------------------------------------
// Galeri
// ---------------------------------------------------------------------------
export const albumSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul album minimal 3 karakter")
    .max(160, "Judul album maksimal 160 karakter"),
  slug: slugField,
  description: z.string().trim().max(4000, "Deskripsi terlalu panjang"),
  event_id: optionalUuid,
  cover_url: optionalUrl,
  publish_status: contentStatusSchema,
});

export type AlbumInput = z.infer<typeof albumSchema>;

export const galleryItemSchema = z
  .object({
    album_id: z.string().trim().regex(UUID_REGEX, "Album tidak valid"),
    media_type: mediaTypeSchema,
    caption: z.string().trim().max(300, "Keterangan maksimal 300 karakter"),
    alt_text: z.string().trim().max(200, "Teks alternatif maksimal 200 karakter"),
    media_url: optionalUrl,
    youtube_url: optionalUrl,
    sort_order: sortOrder,
    publish_status: contentStatusSchema,
  })
  .superRefine((data, ctx) => {
    if (data.media_type === "image") {
      if (!data.media_url) {
        ctx.addIssue({ code: "custom", path: ["media_url"], message: "Unggah gambar terlebih dahulu" });
      }
      if (data.alt_text.length < 3) {
        ctx.addIssue({
          code: "custom",
          path: ["alt_text"],
          message: "Teks alternatif wajib diisi (minimal 3 karakter) untuk aksesibilitas",
        });
      }
    }
    if (data.media_type === "youtube") {
      if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/\S+$/i.test(data.youtube_url)) {
        ctx.addIssue({ code: "custom", path: ["youtube_url"], message: "URL YouTube tidak valid" });
      }
    }
  });

export type GalleryItemInput = z.infer<typeof galleryItemSchema>;

// ---------------------------------------------------------------------------
// Dokumen
// ---------------------------------------------------------------------------
export const documentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul dokumen minimal 3 karakter")
    .max(200, "Judul dokumen maksimal 200 karakter"),
  description: z.string().trim().max(2000, "Deskripsi terlalu panjang"),
  category: z.string().trim().max(80, "Kategori maksimal 80 karakter"),
  visibility: visibilitySchema,
  publish_status: contentStatusSchema,
});

export type DocumentInput = z.infer<typeof documentSchema>;

// ---------------------------------------------------------------------------
// Struktur organisasi
// ---------------------------------------------------------------------------
export const periodSchema = z.object({
  id: optionalUuid.optional(),
  label: z
    .string()
    .trim()
    .min(2, "Label periode minimal 2 karakter")
    .max(60, "Label periode maksimal 60 karakter"),
  start_date: z.string().trim(),
  end_date: z.string().trim(),
  is_active: z.boolean(),
});

export const positionSchema = z.object({
  period_id: z.string().trim().regex(UUID_REGEX, "Periode tidak valid"),
  title: z
    .string()
    .trim()
    .min(2, "Nama jabatan minimal 2 karakter")
    .max(160, "Nama jabatan maksimal 160 karakter"),
  group_name: z
    .string()
    .trim()
    .min(2, "Nama kelompok minimal 2 karakter")
    .max(80, "Nama kelompok maksimal 80 karakter"),
  sort_order: sortOrder,
});

export const memberSchema = z.object({
  period_id: z.string().trim().regex(UUID_REGEX, "Periode tidak valid"),
  position_id: z.string().trim().regex(UUID_REGEX, "Jabatan tidak valid"),
  full_name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter")
    .max(160, "Nama lengkap maksimal 160 karakter"),
  nim: z.string().trim().max(40, "NIM maksimal 40 karakter"),
  photo_url: optionalUrl,
  responsibility: z.string().trim().max(500, "Tanggung jawab maksimal 500 karakter"),
  sort_order: sortOrder,
});

export const associationSchema = z.object({
  name: z.string().trim().min(2, "Nama singkatan minimal 2 karakter").max(80),
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(200),
  slug: slugField,
  description: z.string().trim().max(2000),
  logo_url: optionalUrl,
  is_active: z.boolean(),
  sort_order: sortOrder,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(80),
  slug: slugField,
  description: z.string().trim().max(500),
});

// ---------------------------------------------------------------------------
// Pengaturan website & pengguna
// ---------------------------------------------------------------------------
export const settingsSchema = z.object({
  site_description: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(500),
  instagram_url: requiredUrl,
  campus_url: requiredUrl,
  contact_email: z
    .string()
    .trim()
    .max(320)
    .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Format email tidak valid"),
  contact_phone: z.string().trim().max(40, "Nomor telepon maksimal 40 karakter"),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter").max(300),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

export const inviteUserSchema = z.object({
  email: z.string().trim().email("Format email tidak valid").max(320),
  full_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(160),
  role: roleNameSchema,
});

export const updateUserSchema = z.object({
  profile_id: z.string().trim().regex(UUID_REGEX, "Pengguna tidak valid"),
  role: roleNameSchema,
  is_active: z.boolean(),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(160),
});
