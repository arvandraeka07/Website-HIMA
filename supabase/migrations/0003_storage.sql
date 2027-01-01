-- ============================================================================
-- HIMA ITB AAS Indonesia — Storage buckets & policies
-- 0003_storage.sql
--   media             : publik, gambar (cover berita, foto galeri, foto pengurus)
--   documents         : publik, dokumen yang boleh diunduh publik
--   private-documents : privat, dokumen internal (akses lewat signed URL admin)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'media',
    'media',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
  ),
  (
    'documents',
    'documents',
    true,
    52428800,
    array[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  ),
  (
    'private-documents',
    'private-documents',
    false,
    52428800,
    array[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- storage.objects policies
-- ---------------------------------------------------------------------------
drop policy if exists "hima_media_public_read" on storage.objects;
create policy "hima_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('media', 'documents'));

drop policy if exists "hima_private_documents_staff_read" on storage.objects;
create policy "hima_private_documents_staff_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'private-documents' and public.is_admin());

drop policy if exists "hima_storage_staff_insert" on storage.objects;
create policy "hima_storage_staff_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('media', 'documents', 'private-documents')
    and public.is_staff()
  );

-- Unggah ulang (upsert) dan pemindahan file oleh staf.
drop policy if exists "hima_storage_staff_update" on storage.objects;
create policy "hima_storage_staff_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('media', 'documents', 'private-documents')
    and public.is_staff()
  )
  with check (
    bucket_id in ('media', 'documents', 'private-documents')
    and public.is_staff()
  );

-- Penghapusan file di storage hanya untuk admin/super admin.
drop policy if exists "hima_storage_admin_delete" on storage.objects;
create policy "hima_storage_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('media', 'documents', 'private-documents')
    and public.is_admin()
  );
