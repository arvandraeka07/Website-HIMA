import type {
  ActivityStatus,
  ContentStatus,
  DocumentVisibility,
  RoleName,
  SiteSettings,
} from "@/types/content";

export const SITE = {
  name: "HIMA ITB AAS Indonesia",
  shortName: "HIMA ITB AAS",
  fullName: "Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia",
  institution: "Institut Teknologi Bisnis AAS Indonesia",
  instagram: "https://www.instagram.com/hima_itbaas/",
  instagramHandle: "@hima_itbaas",
  campus: "https://itbaas.ac.id/",
  founded: "18 Oktober 2020",
  address: "Jl. Slamet Riyadi 361, Windan, Makamhaji, Kartasura, Sukoharjo",
  description:
    "Portal resmi Himpunan Mahasiswa (HIMA) ITB AAS Indonesia menjadi ruang kolaborasi, pengembangan potensi, dan penyaluran aspirasi mahasiswa.",
  heroHeadline: "BERSAMA BERTUMBUH, BERKARYA, DAN BERDAMPAK.",
  heroDescription:
    "Himpunan Mahasiswa ITB AAS Indonesia menjadi ruang kolaborasi, pengembangan potensi, dan penyaluran aspirasi mahasiswa.",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/struktur", label: "Struktur" },
  { href: "/program-kerja", label: "Program Kerja" },
  { href: "/berita", label: "Berita" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/galeri", label: "Galeri" },
  { href: "/dokumen", label: "Dokumen" },
  { href: "/kontak", label: "Kontak" },
] as const;

/** Navigasi header: 4 item + tombol Kontak, dengan dua grup dropdown. */
export type HeaderNavItem =
  | { label: string; href: string; children?: undefined }
  | {
      label: string;
      href?: undefined;
      children: ReadonlyArray<{ href: string; label: string }>;
    };

export const HEADER_NAV: ReadonlyArray<HeaderNavItem> = [
  { label: "Beranda", href: "/" },
  {
    label: "Tentang",
    children: [
      { href: "/tentang", label: "Tentang HIMA" },
      { href: "/struktur", label: "Struktur" },
      { href: "/dokumen", label: "Dokumen" },
    ],
  },
  { label: "Program Kerja", href: "/program-kerja" },
  {
    label: "Kabar",
    children: [
      { href: "/berita", label: "Berita" },
      { href: "/kegiatan", label: "Kegiatan" },
      { href: "/galeri", label: "Galeri" },
    ],
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  site_description: SITE.description,
  instagram_url: SITE.instagram,
  campus_url: SITE.campus,
  contact_email: "",
  contact_phone: "",
  address: SITE.address,
};

export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Draft",
  pending_review: "Menunggu review",
  published: "Dipublikasikan",
  archived: "Diarsipkan",
};

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  planned: "Direncanakan",
  ongoing: "Berlangsung",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export const ROLE_LABELS: Record<RoleName, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};

export const VISIBILITY_LABELS: Record<DocumentVisibility, string> = {
  public: "Publik",
  private: "Privat",
};

export const CONTENT_STATUS_OPTIONS: ContentStatus[] = [
  "draft",
  "pending_review",
  "published",
  "archived",
];

export const ACTIVITY_STATUS_OPTIONS: ActivityStatus[] = [
  "planned",
  "ongoing",
  "completed",
  "cancelled",
];

export const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/berita", label: "Berita", icon: "Newspaper", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/program-kerja", label: "Program Kerja", icon: "ListChecks", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/kegiatan", label: "Kegiatan", icon: "CalendarDays", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/struktur", label: "Struktur Organisasi", icon: "Network", roles: ["super_admin", "admin"] },
  { href: "/admin/galeri", label: "Galeri", icon: "Images", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/dokumen", label: "Dokumen", icon: "FileText", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/kalender", label: "Kalender", icon: "CalendarRange", roles: ["super_admin", "admin", "editor"] },
  { href: "/admin/pengguna", label: "Pengguna", icon: "Users", roles: ["super_admin"] },
  { href: "/admin/pengaturan", label: "Pengaturan Website", icon: "Settings", roles: ["super_admin"] },
  { href: "/admin/log-aktivitas", label: "Log Aktivitas", icon: "History", roles: ["super_admin", "admin"] },
] as const;
