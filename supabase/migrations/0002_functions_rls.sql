-- ============================================================================
-- HIMA ITB AAS Indonesia — Functions, trigger auth, dan Row Level Security
-- 0002_functions_rls.sql
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helper peran (security definer agar dapat membaca profiles tanpa rekursi RLS)
-- ---------------------------------------------------------------------------
create or replace function public.current_role_name()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select r.name
  from public.profiles p
  join public.roles r on r.id = p.role_id
  where p.user_id = auth.uid()
    and p.is_active = true
  limit 1;
$$;

create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.profiles p
  where p.user_id = auth.uid()
    and p.is_active = true
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role_name() is not null;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role_name() in ('admin', 'super_admin');
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role_name() = 'super_admin';
$$;

grant execute on function public.current_role_name() to anon, authenticated;
grant execute on function public.current_profile_id() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_super_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Trigger: buat profil otomatis saat user baru dibuat di auth.users
-- Peran awal = editor; Super Admin dapat mengubahnya lewat dashboard.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role_id uuid;
  v_full_name text;
begin
  select id into v_role_id from public.roles where name = 'editor' limit 1;

  if v_role_id is null then
    raise exception 'Peran default "editor" belum tersedia. Jalankan migrasi 0001_schema.sql terlebih dahulu.';
  end if;

  v_full_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'pengguna'), '@', 1)
  );

  insert into public.profiles (user_id, full_name, email, role_id)
  values (new.id, v_full_name, coalesce(new.email, ''), v_role_id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_periods enable row level security;
alter table public.organization_positions enable row level security;
alter table public.organization_members enable row level security;
alter table public.associations enable row level security;
alter table public.news_categories enable row level security;
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.work_programs enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.gallery_items enable row level security;
alter table public.documents enable row level security;
alter table public.activity_logs enable row level security;
alter table public.website_settings enable row level security;

-- ---------------------------------------------------------------------------
-- roles
-- ---------------------------------------------------------------------------
drop policy if exists roles_read_authenticated on public.roles;
create policy roles_read_authenticated on public.roles
  for select to authenticated
  using (true);

drop policy if exists roles_super_all on public.roles;
create policy roles_super_all on public.roles
  for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists profiles_super_all on public.profiles;
create policy profiles_super_all on public.profiles
  for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- organization_periods
-- ---------------------------------------------------------------------------
drop policy if exists organization_periods_public_read on public.organization_periods;
create policy organization_periods_public_read on public.organization_periods
  for select to anon, authenticated
  using (deleted_at is null);

drop policy if exists organization_periods_staff_read on public.organization_periods;
create policy organization_periods_staff_read on public.organization_periods
  for select to authenticated
  using (public.is_staff());

drop policy if exists organization_periods_admin_insert on public.organization_periods;
create policy organization_periods_admin_insert on public.organization_periods
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists organization_periods_admin_update on public.organization_periods;
create policy organization_periods_admin_update on public.organization_periods
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists organization_periods_super_delete on public.organization_periods;
create policy organization_periods_super_delete on public.organization_periods
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- organization_positions
-- ---------------------------------------------------------------------------
drop policy if exists organization_positions_public_read on public.organization_positions;
create policy organization_positions_public_read on public.organization_positions
  for select to anon, authenticated
  using (deleted_at is null);

drop policy if exists organization_positions_staff_read on public.organization_positions;
create policy organization_positions_staff_read on public.organization_positions
  for select to authenticated
  using (public.is_staff());

drop policy if exists organization_positions_admin_insert on public.organization_positions;
create policy organization_positions_admin_insert on public.organization_positions
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists organization_positions_admin_update on public.organization_positions;
create policy organization_positions_admin_update on public.organization_positions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists organization_positions_super_delete on public.organization_positions;
create policy organization_positions_super_delete on public.organization_positions
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- organization_members
-- ---------------------------------------------------------------------------
drop policy if exists organization_members_public_read on public.organization_members;
create policy organization_members_public_read on public.organization_members
  for select to anon, authenticated
  using (
    deleted_at is null
    and exists (
      select 1 from public.organization_positions pos
      where pos.id = position_id and pos.deleted_at is null
    )
  );

drop policy if exists organization_members_staff_read on public.organization_members;
create policy organization_members_staff_read on public.organization_members
  for select to authenticated
  using (public.is_staff());

drop policy if exists organization_members_admin_insert on public.organization_members;
create policy organization_members_admin_insert on public.organization_members
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists organization_members_admin_update on public.organization_members;
create policy organization_members_admin_update on public.organization_members
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists organization_members_super_delete on public.organization_members;
create policy organization_members_super_delete on public.organization_members
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- associations
-- ---------------------------------------------------------------------------
drop policy if exists associations_public_read on public.associations;
create policy associations_public_read on public.associations
  for select to anon, authenticated
  using (deleted_at is null and is_active = true);

drop policy if exists associations_staff_read on public.associations;
create policy associations_staff_read on public.associations
  for select to authenticated
  using (public.is_staff());

drop policy if exists associations_admin_insert on public.associations;
create policy associations_admin_insert on public.associations
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists associations_admin_update on public.associations;
create policy associations_admin_update on public.associations
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists associations_super_delete on public.associations;
create policy associations_super_delete on public.associations
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- news_categories
-- ---------------------------------------------------------------------------
drop policy if exists news_categories_public_read on public.news_categories;
create policy news_categories_public_read on public.news_categories
  for select to anon, authenticated
  using (deleted_at is null);

drop policy if exists news_categories_staff_read on public.news_categories;
create policy news_categories_staff_read on public.news_categories
  for select to authenticated
  using (public.is_staff());

drop policy if exists news_categories_admin_insert on public.news_categories;
create policy news_categories_admin_insert on public.news_categories
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists news_categories_admin_update on public.news_categories;
create policy news_categories_admin_update on public.news_categories
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists news_categories_super_delete on public.news_categories;
create policy news_categories_super_delete on public.news_categories
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- Konten: pola berulang (public read, staff read, editor own, admin all, super delete)
-- owner_column: news.author_id, events/work_programs/gallery_*/documents.created_by
-- ---------------------------------------------------------------------------

-- ============================ news ==========================================
drop policy if exists news_public_read on public.news;
create policy news_public_read on public.news
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);

drop policy if exists news_staff_read on public.news;
create policy news_staff_read on public.news
  for select to authenticated
  using (public.is_staff());

drop policy if exists news_insert on public.news;
create policy news_insert on public.news
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and author_id = public.current_profile_id()
      and status in ('draft', 'pending_review')
    )
  );

drop policy if exists news_update on public.news;
create policy news_update on public.news
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and author_id = public.current_profile_id()
      and status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and author_id = public.current_profile_id()
      and status in ('draft', 'pending_review')
    )
  );

drop policy if exists news_super_delete on public.news;
create policy news_super_delete on public.news
  for delete to authenticated
  using (public.is_super_admin());

-- ============================ events ========================================
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events
  for select to anon, authenticated
  using (publish_status = 'published' and deleted_at is null);

drop policy if exists events_staff_read on public.events;
create policy events_staff_read on public.events
  for select to authenticated
  using (public.is_staff());

drop policy if exists events_insert on public.events;
create policy events_insert on public.events
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists events_update on public.events;
create policy events_update on public.events
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists events_super_delete on public.events;
create policy events_super_delete on public.events
  for delete to authenticated
  using (public.is_super_admin());

-- ============================ work_programs =================================
drop policy if exists work_programs_public_read on public.work_programs;
create policy work_programs_public_read on public.work_programs
  for select to anon, authenticated
  using (publish_status = 'published' and deleted_at is null);

drop policy if exists work_programs_staff_read on public.work_programs;
create policy work_programs_staff_read on public.work_programs
  for select to authenticated
  using (public.is_staff());

drop policy if exists work_programs_insert on public.work_programs;
create policy work_programs_insert on public.work_programs
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists work_programs_update on public.work_programs;
create policy work_programs_update on public.work_programs
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists work_programs_super_delete on public.work_programs;
create policy work_programs_super_delete on public.work_programs
  for delete to authenticated
  using (public.is_super_admin());

-- ============================ gallery_albums ================================
drop policy if exists gallery_albums_public_read on public.gallery_albums;
create policy gallery_albums_public_read on public.gallery_albums
  for select to anon, authenticated
  using (publish_status = 'published' and deleted_at is null);

drop policy if exists gallery_albums_staff_read on public.gallery_albums;
create policy gallery_albums_staff_read on public.gallery_albums
  for select to authenticated
  using (public.is_staff());

drop policy if exists gallery_albums_insert on public.gallery_albums;
create policy gallery_albums_insert on public.gallery_albums
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists gallery_albums_update on public.gallery_albums;
create policy gallery_albums_update on public.gallery_albums
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists gallery_albums_super_delete on public.gallery_albums;
create policy gallery_albums_super_delete on public.gallery_albums
  for delete to authenticated
  using (public.is_super_admin());

-- ============================ gallery_items =================================
drop policy if exists gallery_items_public_read on public.gallery_items;
create policy gallery_items_public_read on public.gallery_items
  for select to anon, authenticated
  using (
    publish_status = 'published'
    and deleted_at is null
    and exists (
      select 1 from public.gallery_albums a
      where a.id = album_id and a.publish_status = 'published' and a.deleted_at is null
    )
  );

drop policy if exists gallery_items_staff_read on public.gallery_items;
create policy gallery_items_staff_read on public.gallery_items
  for select to authenticated
  using (public.is_staff());

drop policy if exists gallery_items_insert on public.gallery_items;
create policy gallery_items_insert on public.gallery_items
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists gallery_items_update on public.gallery_items;
create policy gallery_items_update on public.gallery_items
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and created_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists gallery_items_super_delete on public.gallery_items;
create policy gallery_items_super_delete on public.gallery_items
  for delete to authenticated
  using (public.is_super_admin());

-- ============================ documents =====================================
drop policy if exists documents_public_read on public.documents;
create policy documents_public_read on public.documents
  for select to anon, authenticated
  using (publish_status = 'published' and visibility = 'public' and deleted_at is null);

drop policy if exists documents_staff_read on public.documents;
create policy documents_staff_read on public.documents
  for select to authenticated
  using (public.is_staff());

drop policy if exists documents_insert on public.documents;
create policy documents_insert on public.documents
  for insert to authenticated
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and uploaded_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists documents_update on public.documents;
create policy documents_update on public.documents
  for update to authenticated
  using (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and uploaded_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
      and deleted_at is null
    )
  )
  with check (
    public.is_admin()
    or (
      public.current_role_name() = 'editor'
      and uploaded_by = public.current_profile_id()
      and publish_status in ('draft', 'pending_review')
    )
  );

drop policy if exists documents_super_delete on public.documents;
create policy documents_super_delete on public.documents
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- activity_logs (hanya baca untuk admin; tulis hanya oleh staf untuk dirinya)
-- ---------------------------------------------------------------------------
drop policy if exists activity_logs_admin_read on public.activity_logs;
create policy activity_logs_admin_read on public.activity_logs
  for select to authenticated
  using (public.is_admin());

drop policy if exists activity_logs_staff_insert on public.activity_logs;
create policy activity_logs_staff_insert on public.activity_logs
  for insert to authenticated
  with check (actor_id = public.current_profile_id() and public.is_staff());

-- ---------------------------------------------------------------------------
-- website_settings (baca publik; ubah hanya Super Admin)
-- ---------------------------------------------------------------------------
drop policy if exists website_settings_public_read on public.website_settings;
create policy website_settings_public_read on public.website_settings
  for select to anon, authenticated
  using (true);

drop policy if exists website_settings_super_all on public.website_settings;
create policy website_settings_super_all on public.website_settings
  for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());
