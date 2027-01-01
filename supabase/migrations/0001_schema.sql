-- ============================================================================
-- HIMA ITB AAS Indonesia — Portal Schema
-- 0001_schema.sql : tabel, index, trigger updated_at
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Fungsi umum: update kolom updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Peran & profil pengguna
-- ---------------------------------------------------------------------------
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name in ('super_admin', 'admin', 'editor')),
  description text,
  created_at timestamptz not null default now()
);

comment on table public.roles is 'Peran pengguna dashboard: super_admin, admin, editor.';

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role_id uuid not null references public.roles(id) on delete restrict,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_id_idx on public.profiles(role_id);
create index profiles_user_id_idx on public.profiles(user_id);

comment on table public.profiles is 'Profil pengurus yang dapat mengakses dashboard.';

-- ---------------------------------------------------------------------------
-- Struktur organisasi & periode kepengurusan
-- ---------------------------------------------------------------------------
create table public.organization_periods (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,
  start_date date,
  end_date date,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Hanya boleh ada satu periode aktif (yang belum diarsipkan).
create unique index organization_periods_single_active_idx
  on public.organization_periods ((is_active))
  where is_active and deleted_at is null;

create table public.organization_positions (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.organization_periods(id) on delete cascade,
  title text not null,
  group_name text not null,
  parent_id uuid references public.organization_positions(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index organization_positions_period_idx on public.organization_positions(period_id);
create index organization_positions_sort_idx on public.organization_positions(period_id, sort_order);

create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  period_id uuid not null references public.organization_periods(id) on delete cascade,
  position_id uuid not null references public.organization_positions(id) on delete cascade,
  full_name text not null,
  nim text,
  photo_url text,
  responsibility text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index organization_members_period_idx on public.organization_members(period_id);
create index organization_members_position_idx on public.organization_members(position_id);

-- ---------------------------------------------------------------------------
-- Himpunan Mahasiswa Program Studi (ekosistem HMP — hanya informasi)
-- ---------------------------------------------------------------------------
create table public.associations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  full_name text not null,
  slug text not null,
  description text,
  logo_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index associations_slug_active_idx
  on public.associations (slug)
  where deleted_at is null;

-- ---------------------------------------------------------------------------
-- Berita
-- ---------------------------------------------------------------------------
create table public.news_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index news_categories_slug_active_idx
  on public.news_categories (slug)
  where deleted_at is null;

create table public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null,
  excerpt text,
  content text not null default '',
  cover_url text,
  category_id uuid references public.news_categories(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'published', 'archived')),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index news_slug_active_idx on public.news (slug) where deleted_at is null;
create index news_status_idx on public.news (status) where deleted_at is null;
create index news_category_idx on public.news (category_id);
create index news_published_at_idx on public.news (published_at desc);
create index news_author_idx on public.news (author_id);

-- ---------------------------------------------------------------------------
-- Kegiatan / acara
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null,
  description text,
  cover_url text,
  location text,
  start_at timestamptz not null,
  end_at timestamptz,
  event_status text not null default 'planned'
    check (event_status in ('planned', 'ongoing', 'completed', 'cancelled')),
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'archived')),
  pic_name text,
  pic_profile_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint events_time_check check (end_at is null or end_at >= start_at)
);

create unique index events_slug_active_idx on public.events (slug) where deleted_at is null;
create index events_start_at_idx on public.events (start_at);
create index events_publish_status_idx on public.events (publish_status) where deleted_at is null;
create index events_created_by_idx on public.events (created_by);

-- ---------------------------------------------------------------------------
-- Program kerja
-- ---------------------------------------------------------------------------
create table public.work_programs (
  id uuid primary key default gen_random_uuid(),
  period_id uuid references public.organization_periods(id) on delete set null,
  title text not null,
  description text,
  schedule_label text,
  start_date date,
  end_date date,
  program_status text not null default 'planned'
    check (program_status in ('planned', 'ongoing', 'completed', 'cancelled')),
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'archived')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint work_programs_date_check check (end_date is null or start_date is null or end_date >= start_date)
);

create index work_programs_period_idx on public.work_programs (period_id);
create index work_programs_status_idx on public.work_programs (publish_status) where deleted_at is null;
create index work_programs_created_by_idx on public.work_programs (created_by);

-- ---------------------------------------------------------------------------
-- Galeri (album + item gambar/YouTube)
-- ---------------------------------------------------------------------------
create table public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null,
  description text,
  event_id uuid references public.events(id) on delete set null,
  cover_url text,
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index gallery_albums_slug_active_idx on public.gallery_albums (slug) where deleted_at is null;
create index gallery_albums_event_idx on public.gallery_albums (event_id);
create index gallery_albums_created_by_idx on public.gallery_albums (created_by);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.gallery_albums(id) on delete cascade,
  media_type text not null default 'image' check (media_type in ('image', 'youtube')),
  caption text,
  alt_text text,
  media_url text,
  youtube_url text,
  sort_order integer not null default 0,
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint gallery_items_media_check check (
    (media_type = 'image' and media_url is not null)
    or (media_type = 'youtube' and youtube_url is not null)
  )
);

create index gallery_items_album_idx on public.gallery_items (album_id);
create index gallery_items_created_by_idx on public.gallery_items (created_by);

-- ---------------------------------------------------------------------------
-- Dokumen
-- ---------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  file_path text not null,
  file_size bigint,
  mime_type text,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  publish_status text not null default 'draft'
    check (publish_status in ('draft', 'pending_review', 'published', 'archived')),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index documents_status_idx on public.documents (publish_status) where deleted_at is null;
create index documents_uploaded_by_idx on public.documents (uploaded_by);

-- ---------------------------------------------------------------------------
-- Log aktivitas & pengaturan website
-- ---------------------------------------------------------------------------
create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index activity_logs_created_at_idx on public.activity_logs (created_at desc);
create index activity_logs_entity_idx on public.activity_logs (entity_type, entity_id);
create index activity_logs_actor_idx on public.activity_logs (actor_id);

create table public.website_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Trigger updated_at
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'organization_periods', 'organization_positions', 'organization_members',
    'associations', 'news_categories', 'news', 'events', 'work_programs',
    'gallery_albums', 'gallery_items', 'documents'
  ]
  loop
    execute format('drop trigger if exists %I on public.%I', 'set_' || t || '_updated_at', t);
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      'set_' || t || '_updated_at', t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Seed peran (wajib ada sebelum trigger auth membuat profil)
-- ---------------------------------------------------------------------------
insert into public.roles (name, description) values
  ('super_admin', 'Akses penuh: konten, pengguna, pengaturan website, dan hapus permanen.'),
  ('admin', 'Mengelola seluruh konten, struktur organisasi, galeri, dan dokumen.'),
  ('editor', 'Membuat dan mengubah konten miliknya, lalu mengajukan review publikasi.')
on conflict (name) do nothing;
