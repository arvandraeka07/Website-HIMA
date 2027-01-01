export type RoleName = "super_admin" | "admin" | "editor";
export type ContentStatus = "draft" | "pending_review" | "published" | "archived";
export type ActivityStatus = "planned" | "ongoing" | "completed" | "cancelled";
export type DocumentVisibility = "public" | "private";
export type MediaType = "image" | "youtube";

export interface Role {
  id: string;
  name: RoleName;
  description: string | null;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role_id: string;
  role?: Role | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_url: string | null;
  category_id: string | null;
  category?: Pick<NewsCategory, "id" | "name" | "slug"> | null;
  author_id: string | null;
  author?: { full_name: string } | null;
  status: ContentStatus;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  location: string | null;
  start_at: string;
  end_at: string | null;
  event_status: ActivityStatus;
  publish_status: ContentStatus;
  pic_name: string | null;
  pic_profile_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface WorkProgram {
  id: string;
  period_id: string | null;
  title: string;
  description: string | null;
  schedule_label: string | null;
  start_date: string | null;
  end_date: string | null;
  program_status: ActivityStatus;
  publish_status: ContentStatus;
  is_featured: boolean;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface OrganizationPeriod {
  id: string;
  label: string;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationPosition {
  id: string;
  period_id: string;
  title: string;
  group_name: string;
  parent_id: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  period_id: string;
  position_id: string;
  full_name: string;
  nim: string | null;
  photo_url: string | null;
  responsibility: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Association {
  id: string;
  name: string;
  full_name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_id: string | null;
  cover_url: string | null;
  publish_status: ContentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface GalleryItem {
  id: string;
  album_id: string;
  media_type: MediaType;
  caption: string | null;
  alt_text: string | null;
  media_url: string | null;
  youtube_url: string | null;
  sort_order: number;
  publish_status: ContentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  album?: Pick<GalleryAlbum, "id" | "title" | "slug"> | null;
}

export interface DocumentItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  visibility: DocumentVisibility;
  publish_status: ContentStatus;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  actor?: { full_name: string } | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface WebsiteSetting {
  key: string;
  value: unknown;
  updated_by: string | null;
  updated_at: string;
}

export interface SiteSettings {
  site_description: string;
  instagram_url: string;
  campus_url: string;
  contact_email: string;
  contact_phone: string;
  address: string;
}

export interface StructureMemberView {
  id: string;
  full_name: string;
  nim: string | null;
  photo_url: string | null;
  responsibility: string | null;
}

export interface StructurePositionView {
  id: string;
  title: string;
  members: StructureMemberView[];
}

export interface StructureGroupView {
  title: string;
  positions: StructurePositionView[];
}

export interface PublicStructure {
  period_label: string;
  groups: StructureGroupView[];
}
