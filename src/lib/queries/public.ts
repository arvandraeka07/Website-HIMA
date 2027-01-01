import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import {
  FALLBACK_STRUCTURE,
  STRUCTURE_GROUP_ORDER,
  VERIFIED_PROGRAMS,
} from "@/lib/verified-data";
import type {
  ActivityStatus,
  MediaType,
  PublicStructure,
  SiteSettings,
} from "@/types/content";

const REVALIDATE_SECONDS = 60;
export const PUBLIC_REVALIDATE = REVALIDATE_SECONDS;

// ---------------------------------------------------------------------------
// Tipe tampilan publik
// ---------------------------------------------------------------------------
export interface PublicNews {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_url: string | null;
  published_at: string | null;
  created_at: string;
  is_featured: boolean;
  category: { id: string; name: string; slug: string } | null;
  author: { full_name: string } | null;
}

export interface PublicNewsDetail extends PublicNews {
  content: string;
  updated_at: string;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface PublicEvent {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  location: string | null;
  start_at: string;
  end_at: string | null;
  event_status: ActivityStatus;
  pic_name: string | null;
}

export interface PublicProgram {
  id: string;
  title: string;
  description: string | null;
  schedule_label: string | null;
  start_date: string | null;
  end_date: string | null;
  program_status: ActivityStatus;
  is_featured: boolean;
  sort_order: number;
}

export interface PublicAlbum {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  event_id: string | null;
  item_count: number;
  preview_url: string | null;
  created_at: string;
}

export interface PublicGalleryItem {
  id: string;
  media_type: MediaType;
  caption: string | null;
  alt_text: string | null;
  media_url: string | null;
  youtube_url: string | null;
  sort_order: number;
}

export interface PublicAlbumDetail {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  event_id: string | null;
  items: PublicGalleryItem[];
}

export interface PublicDocument {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
}

export interface PublicAssociation {
  id: string;
  name: string;
  full_name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
}

// ---------------------------------------------------------------------------
// Fallback data (hanya dipakai bila Supabase belum dikonfigurasi / error)
// ---------------------------------------------------------------------------
const FALLBACK_DOCUMENTS: PublicDocument[] = [
  {
    id: "fallback-ad-art-2027",
    title: "Anggaran Dasar dan Anggaran Rumah Tangga HIMA 2027",
    description:
      "Dokumen resmi Anggaran Dasar dan Anggaran Rumah Tangga HIMA ITB AAS Indonesia Tahun 2027, disahkan pada RAMA I.",
    category: "Dokumen Organisasi",
    file_path: "public:/documents/ad-art-hima-2027.pdf",
    file_size: 767610,
    mime_type: "application/pdf",
    created_at: "2026-12-31T00:00:00.000Z",
  },
];

const FALLBACK_PROGRAMS: PublicProgram[] = VERIFIED_PROGRAMS.map((program, index) => ({
  id: `fallback-program-${index + 1}`,
  title: program.title,
  description: null,
  schedule_label: program.schedule_label,
  start_date: null,
  end_date: null,
  program_status: program.program_status,
  is_featured: true,
  sort_order: program.sort_order,
}));

function emptyPage<T>(perPage: number): Paginated<T> {
  return { items: [], total: 0, page: 1, perPage, totalPages: 0 };
}

function clampPage(value: number | undefined): number {
  if (!value || !Number.isFinite(value)) return 1;
  return Math.max(1, Math.trunc(value));
}

// ---------------------------------------------------------------------------
// Pengaturan situs
// ---------------------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;

  try {
    const { data, error } = await supabase.from("website_settings").select("key, value");
    if (error || !data) return DEFAULT_SETTINGS;

    const settings: SiteSettings = { ...DEFAULT_SETTINGS };
    for (const row of data as Array<{ key: string; value: unknown }>) {
      if (
        typeof row.value === "string" &&
        (row.key === "site_description" ||
          row.key === "instagram_url" ||
          row.key === "campus_url" ||
          row.key === "contact_email" ||
          row.key === "contact_phone" ||
          row.key === "address")
      ) {
        settings[row.key] = row.value;
      }
    }
    return settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// ---------------------------------------------------------------------------
// Struktur organisasi
// ---------------------------------------------------------------------------
interface PositionRow {
  id: string;
  title: string;
  group_name: string;
  sort_order: number;
}

interface MemberRow {
  id: string;
  position_id: string;
  full_name: string;
  nim: string | null;
  photo_url: string | null;
  responsibility: string | null;
  sort_order: number;
}

export async function getPublicStructure(): Promise<PublicStructure> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_STRUCTURE;

  try {
    const { data: activePeriod, error: periodError } = await supabase
      .from("organization_periods")
      .select("id, label")
      .eq("is_active", true)
      .is("deleted_at", null)
      .limit(1)
      .maybeSingle<{ id: string; label: string }>();

    if (periodError) return FALLBACK_STRUCTURE;

    let period = activePeriod;
    if (!period) {
      const { data: latest, error: latestError } = await supabase
        .from("organization_periods")
        .select("id, label")
        .is("deleted_at", null)
        .order("label", { ascending: false })
        .limit(1)
        .maybeSingle<{ id: string; label: string }>();
      if (latestError) return FALLBACK_STRUCTURE;
      period = latest;
    }

    if (!period) return { period_label: "-", groups: [] };

    const [positionsRes, membersRes] = await Promise.all([
      supabase
        .from("organization_positions")
        .select("id, title, group_name, sort_order")
        .eq("period_id", period.id)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
      supabase
        .from("organization_members")
        .select("id, position_id, full_name, nim, photo_url, responsibility, sort_order")
        .eq("period_id", period.id)
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
    ]);

    if (positionsRes.error || membersRes.error) return FALLBACK_STRUCTURE;

    const positions = (positionsRes.data ?? []) as PositionRow[];
    const members = (membersRes.data ?? []) as MemberRow[];

    if (positions.length === 0) return { period_label: period.label, groups: [] };

    const membersByPosition = new Map<string, MemberRow[]>();
    for (const member of members) {
      membersByPosition.set(member.position_id, [
        ...(membersByPosition.get(member.position_id) ?? []),
        member,
      ]);
    }

    const grouped = new Map<string, PositionRow[]>();
    for (const position of positions) {
      grouped.set(position.group_name, [...(grouped.get(position.group_name) ?? []), position]);
    }

    const groupNames = [
      ...STRUCTURE_GROUP_ORDER.filter((name) => grouped.has(name)),
      ...[...grouped.keys()].filter((name) => !STRUCTURE_GROUP_ORDER.includes(name)),
    ];

    return {
      period_label: period.label,
      groups: groupNames.map((groupTitle) => ({
        title: groupTitle,
        positions: (grouped.get(groupTitle) ?? []).map((position) => ({
          id: position.id,
          title: position.title,
          members: (membersByPosition.get(position.id) ?? []).map((member) => ({
            id: member.id,
            full_name: member.full_name,
            nim: member.nim,
            photo_url: member.photo_url,
            responsibility: member.responsibility,
          })),
        })),
      })),
    };
  } catch {
    return FALLBACK_STRUCTURE;
  }
}

// ---------------------------------------------------------------------------
// Program kerja
// ---------------------------------------------------------------------------
export async function getPublishedPrograms(): Promise<PublicProgram[]> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_PROGRAMS;

  try {
    const { data, error } = await supabase
      .from("work_programs")
      .select(
        "id, title, description, schedule_label, start_date, end_date, program_status, is_featured, sort_order",
      )
      .eq("publish_status", "published")
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("start_date", { ascending: true, nullsFirst: true });

    if (error) return FALLBACK_PROGRAMS;
    return (data ?? []) as PublicProgram[];
  } catch {
    return FALLBACK_PROGRAMS;
  }
}

export async function getProgramPeriods(): Promise<Array<{ id: string; label: string }>> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from("organization_periods")
      .select("id, label")
      .is("deleted_at", null)
      .order("label", { ascending: false });
    return (data ?? []) as Array<{ id: string; label: string }>;
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Berita
// ---------------------------------------------------------------------------
const NEWS_CARD_FIELDS =
  "id, title, slug, excerpt, cover_url, published_at, created_at, is_featured, category:news_categories(id, name, slug), author:profiles(full_name)";

export async function getNewsCategories(): Promise<PublicCategory[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("news_categories")
      .select("id, name, slug")
      .is("deleted_at", null)
      .order("name", { ascending: true });
    if (error) return [];
    return (data ?? []) as PublicCategory[];
  } catch {
    return [];
  }
}

export async function getPublishedNews(options: {
  page?: number;
  perPage?: number;
  categorySlug?: string | null;
  query?: string | null;
}): Promise<Paginated<PublicNews>> {
  const perPage = Math.min(24, Math.max(1, options.perPage ?? 6));
  const page = clampPage(options.page);
  const supabase = createPublicClient();
  if (!supabase) return emptyPage<PublicNews>(perPage);

  try {
    let categoryId: string | null = null;
    if (options.categorySlug) {
      const { data: category } = await supabase
        .from("news_categories")
        .select("id")
        .eq("slug", options.categorySlug)
        .is("deleted_at", null)
        .maybeSingle<{ id: string }>();
      if (!category) return { items: [], total: 0, page, perPage, totalPages: 0 };
      categoryId = category.id;
    }

    let request = supabase
      .from("news")
      .select(NEWS_CARD_FIELDS, { count: "exact" })
      .eq("status", "published")
      .is("deleted_at", null);

    if (categoryId) request = request.eq("category_id", categoryId);

    const cleanQuery = (options.query ?? "").replace(/[%,()]/g, " ").replace(/\s+/g, " ").trim();
    if (cleanQuery) {
      request = request.or(`title.ilike.%${cleanQuery}%,excerpt.ilike.%${cleanQuery}%`);
    }

    const from = (page - 1) * perPage;
    const { data, count, error } = await request
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .range(from, from + perPage - 1);

    if (error) return emptyPage<PublicNews>(perPage);

    const total = count ?? 0;
    return {
      items: (data ?? []) as unknown as PublicNews[],
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    };
  } catch {
    return emptyPage<PublicNews>(perPage);
  }
}

export async function getLatestNews(limit = 3): Promise<PublicNews[]> {
  const result = await getPublishedNews({ page: 1, perPage: limit });
  return result.items;
}

export async function getNewsBySlug(slug: string): Promise<PublicNewsDetail | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("news")
      .select(
        "id, title, slug, excerpt, content, cover_url, published_at, created_at, updated_at, is_featured, category:news_categories(id, name, slug), author:profiles(full_name)",
      )
      .eq("slug", slug)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data) return null;
    return data as unknown as PublicNewsDetail;
  } catch {
    return null;
  }
}

export async function getRelatedNews(
  categoryId: string | null,
  excludeId: string,
  limit = 3,
): Promise<PublicNews[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  try {
    let request = supabase
      .from("news")
      .select(NEWS_CARD_FIELDS)
      .eq("status", "published")
      .is("deleted_at", null)
      .neq("id", excludeId);
    if (categoryId) request = request.eq("category_id", categoryId);

    const { data } = await request
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(limit);
    return (data ?? []) as unknown as PublicNews[];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Kegiatan
// ---------------------------------------------------------------------------
const EVENT_FIELDS =
  "id, title, slug, description, cover_url, location, start_at, end_at, event_status, pic_name";

export async function getPublishedEvents(options: {
  filter?: "upcoming" | "past" | "all";
  page?: number;
  perPage?: number;
}): Promise<Paginated<PublicEvent>> {
  const perPage = Math.min(24, Math.max(1, options.perPage ?? 6));
  const page = clampPage(options.page);
  const filter = options.filter ?? "all";
  const supabase = createPublicClient();
  if (!supabase) return emptyPage<PublicEvent>(perPage);

  try {
    const nowIso = new Date().toISOString();
    let request = supabase
      .from("events")
      .select(EVENT_FIELDS, { count: "exact" })
      .eq("publish_status", "published")
      .is("deleted_at", null);

    if (filter === "upcoming") request = request.gte("start_at", nowIso).order("start_at", { ascending: true });
    else if (filter === "past") request = request.lt("start_at", nowIso).order("start_at", { ascending: false });
    else request = request.order("start_at", { ascending: false });

    const from = (page - 1) * perPage;
    const { data, count, error } = await request.range(from, from + perPage - 1);
    if (error) return emptyPage<PublicEvent>(perPage);

    const total = count ?? 0;
    return {
      items: (data ?? []) as PublicEvent[],
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    };
  } catch {
    return emptyPage<PublicEvent>(perPage);
  }
}

export async function getUpcomingEvents(limit = 3): Promise<PublicEvent[]> {
  const result = await getPublishedEvents({ filter: "upcoming", perPage: limit });
  return result.items;
}

export async function getEventBySlug(slug: string): Promise<PublicEvent | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_FIELDS)
      .eq("slug", slug)
      .eq("publish_status", "published")
      .is("deleted_at", null)
      .maybeSingle<PublicEvent>();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Galeri
// ---------------------------------------------------------------------------
interface AlbumItemRow {
  id: string;
  media_type: MediaType;
  caption: string | null;
  alt_text: string | null;
  media_url: string | null;
  youtube_url: string | null;
  sort_order: number;
  publish_status: string;
  deleted_at: string | null;
}

interface AlbumRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  event_id: string | null;
  created_at: string;
  items?: AlbumItemRow[];
}

function visibleItems(items: AlbumItemRow[] | undefined): AlbumItemRow[] {
  return (items ?? [])
    .filter((item) => item.deleted_at === null && item.publish_status === "published")
    .sort((a, b) => a.sort_order - b.sort_order);
}

const ALBUM_SELECT =
  "id, title, slug, description, cover_url, event_id, created_at, items:gallery_items(id, media_type, media_url, sort_order, publish_status, deleted_at)";

function mapAlbum(album: AlbumRow): PublicAlbum {
  const items = visibleItems(album.items);
  const firstImage = items.find((item) => item.media_type === "image" && item.media_url);
  return {
    id: album.id,
    title: album.title,
    slug: album.slug,
    description: album.description,
    cover_url: album.cover_url,
    event_id: album.event_id,
    item_count: items.length,
    preview_url: album.cover_url ?? firstImage?.media_url ?? null,
    created_at: album.created_at,
  };
}

export async function getPublicAlbums(): Promise<PublicAlbum[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("gallery_albums")
      .select(ALBUM_SELECT)
      .eq("publish_status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) return [];
    return ((data ?? []) as unknown as AlbumRow[]).map(mapAlbum);
  } catch {
    return [];
  }
}

export async function getAlbumsByEvent(eventId: string): Promise<PublicAlbum[]> {
  const supabase = createPublicClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from("gallery_albums")
      .select(ALBUM_SELECT)
      .eq("event_id", eventId)
      .eq("publish_status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) return [];
    return ((data ?? []) as unknown as AlbumRow[]).map(mapAlbum);
  } catch {
    return [];
  }
}

export async function getAlbumBySlug(slug: string): Promise<PublicAlbumDetail | null> {
  const supabase = createPublicClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("gallery_albums")
      .select(
        "id, title, slug, description, cover_url, event_id, created_at, items:gallery_items(id, media_type, caption, alt_text, media_url, youtube_url, sort_order, publish_status, deleted_at)",
      )
      .eq("slug", slug)
      .eq("publish_status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data) return null;

    const album = data as unknown as AlbumRow;
    return {
      id: album.id,
      title: album.title,
      slug: album.slug,
      description: album.description,
      cover_url: album.cover_url,
      event_id: album.event_id,
      items: visibleItems(album.items).map((item) => ({
        id: item.id,
        media_type: item.media_type,
        caption: item.caption,
        alt_text: item.alt_text,
        media_url: item.media_url,
        youtube_url: item.youtube_url,
        sort_order: item.sort_order,
      })),
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Dokumen
// ---------------------------------------------------------------------------
export async function getPublicDocuments(): Promise<PublicDocument[]> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_DOCUMENTS;

  try {
    const { data, error } = await supabase
      .from("documents")
      .select("id, title, description, category, file_path, file_size, mime_type, created_at")
      .eq("publish_status", "published")
      .eq("visibility", "public")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) return FALLBACK_DOCUMENTS;
    return (data ?? []) as PublicDocument[];
  } catch {
    return FALLBACK_DOCUMENTS;
  }
}

// ---------------------------------------------------------------------------
// Ekosistem HMP
// ---------------------------------------------------------------------------
const FALLBACK_ASSOCIATIONS: PublicAssociation[] = [
  {
    id: "fallback-formasi",
    name: "FORMASI",
    full_name: "Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi",
    slug: "formasi",
    description: null,
    logo_url: null,
  },
  {
    id: "fallback-ekonomi-syariah",
    name: "HMP Ekonomi Syariah",
    full_name: "Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah",
    slug: "hmp-ekonomi-syariah",
    description: null,
    logo_url: null,
  },
  {
    id: "fallback-kebijakan-pajak",
    name: "HMP Kebijakan dan Manajemen Pajak",
    full_name: "Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak",
    slug: "hmp-kebijakan-manajemen-pajak",
    description: null,
    logo_url: null,
  },
  {
    id: "fallback-himatika",
    name: "HIMATIKA",
    full_name: "Himpunan Mahasiswa Program Studi S1 Informatika",
    slug: "himatika",
    description: null,
    logo_url: null,
  },
  {
    id: "fallback-hipma-hukum",
    name: "HIPMA HUKUM",
    full_name: "Himpunan Mahasiswa Program Studi S1 Hukum",
    slug: "hipma-hukum",
    description: null,
    logo_url: null,
  },
];

export async function getPublicAssociations(): Promise<PublicAssociation[]> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_ASSOCIATIONS;

  try {
    const { data, error } = await supabase
      .from("associations")
      .select("id, name, full_name, slug, description, logo_url")
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true });

    if (error) return FALLBACK_ASSOCIATIONS;
    return (data ?? []) as PublicAssociation[];
  } catch {
    return FALLBACK_ASSOCIATIONS;
  }
}
