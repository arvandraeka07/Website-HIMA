-- ============================================================================
-- HIMA ITB AAS Indonesia — Seed data terverifikasi (AD/ART HIMA 2027)
-- 0004_seed.sql
-- Semua data di bawah bersumber dari AD/ART HIMA 2027. Tidak ada nama, angka,
-- atau klaim yang ditambahkan tanpa sumber.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Peran
-- ---------------------------------------------------------------------------
insert into public.roles (name, description) values
  ('super_admin', 'Akses penuh: konten, pengguna, pengaturan website, dan hapus permanen.'),
  ('admin', 'Mengelola seluruh konten, struktur organisasi, galeri, dan dokumen.'),
  ('editor', 'Membuat dan mengubah konten miliknya, lalu mengajukan review publikasi.')
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- Kategori berita
-- ---------------------------------------------------------------------------
insert into public.news_categories (name, slug, description) values
  ('Kegiatan', 'kegiatan', 'Liputan kegiatan HIMA.'),
  ('Pengumuman', 'pengumuman', 'Informasi resmi dan pengumuman organisasi.'),
  ('Prestasi', 'prestasi', 'Capaian mahasiswa dan organisasi.'),
  ('Organisasi', 'organisasi', 'Kabar internal dan kepengurusan.')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Periode, jabatan, dan pengurus terverifikasi
-- ---------------------------------------------------------------------------
do $$
declare
  v_period_id uuid;
begin
  insert into public.organization_periods (label, is_active)
  values ('2027', true)
  on conflict (label) do update
    set label = excluded.label
  returning id into v_period_id;

  if not exists (
    select 1 from public.organization_positions
    where period_id = v_period_id and deleted_at is null
  ) then
    insert into public.organization_positions (period_id, title, group_name, sort_order) values
      (v_period_id, 'Wakil Rektor III (Bidang Kemahasiswaan)', 'Pembina & Penasihat', 1),
      (v_period_id, 'Kaprodi (Pembina HIMA)', 'Pembina & Penasihat', 2),
      (v_period_id, 'Badan Eksekutif Mahasiswa', 'Pembina & Penasihat', 3),
      (v_period_id, 'Demisioner (Penasihat)', 'Pembina & Penasihat', 4),
      (v_period_id, 'Ketua HIMA', 'Pimpinan', 5),
      (v_period_id, 'Wakil Ketua HIMA', 'Pimpinan', 6),
      (v_period_id, 'Sekretaris', 'Badan Pengurus Harian', 7),
      (v_period_id, 'Bendahara', 'Badan Pengurus Harian', 8),
      (v_period_id, 'Humas', 'Badan Pengurus Harian', 9),
      (v_period_id, 'PDD', 'Badan Pengurus Harian', 10),
      (v_period_id, 'Bidang Pendidikan', 'Badan Pengurus Harian', 11),
      (v_period_id, 'Bidang Softskill', 'Badan Pengurus Harian', 12),
      (v_period_id, 'Divisi SDM dan Kemahasiswaan', 'Divisi', 13),
      (v_period_id, 'Divisi Pengabdian Masyarakat dan Kewirausahaan', 'Divisi', 14),
      (v_period_id, 'Divisi Pendidikan dan Minat Bakat', 'Divisi', 15),
      (v_period_id, 'Divisi Informasi dan Komunikasi (Media)', 'Divisi', 16);
  end if;

  insert into public.organization_members (period_id, position_id, full_name, nim, sort_order)
  select v_period_id, p.id, m.full_name, m.nim, 1
  from (
    values
      ('Ketua HIMA', 'Reyhan Oscar Syah Putra', '2024SM037'),
      ('Sekretaris', 'Dinar Wuri Pertiwi', '2025SAK11')
  ) as m(position_title, full_name, nim)
  join public.organization_positions p
    on p.period_id = v_period_id
   and p.title = m.position_title
   and p.deleted_at is null
  where not exists (
    select 1 from public.organization_members om
    where om.period_id = v_period_id
      and om.position_id = p.id
      and om.deleted_at is null
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Ekosistem HMP (AD/ART Pasal 11 ayat 8)
-- ---------------------------------------------------------------------------
insert into public.associations (name, full_name, slug, sort_order)
select v.name, v.full_name, v.slug, v.sort_order
from (
  values
    ('FORMASI', 'Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi', 'formasi', 1),
    ('HMP Ekonomi Syariah', 'Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah', 'hmp-ekonomi-syariah', 2),
    ('HMP Kebijakan dan Manajemen Pajak', 'Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak', 'hmp-kebijakan-manajemen-pajak', 3),
    ('HIMATIKA', 'Himpunan Mahasiswa Program Studi S1 Informatika', 'himatika', 4),
    ('HIPMA HUKUM', 'Himpunan Mahasiswa Program Studi S1 Hukum', 'hipma-hukum', 5)
) as v(name, full_name, slug, sort_order)
where not exists (
  select 1 from public.associations a
  where a.slug = v.slug and a.deleted_at is null
);

-- ---------------------------------------------------------------------------
-- Program kerja HIMA 2027 (lampiran Program Kerja AD/ART)
-- ---------------------------------------------------------------------------
insert into public.work_programs
  (period_id, title, schedule_label, program_status, publish_status, is_featured, sort_order)
select p.id, v.title, v.schedule_label, 'planned', 'published', true, v.sort_order
from (
  values
    ('Bazar', 'Agustus 2027', 1),
    ('Open Recruitment (OPREC)', 'Agustus 2027', 2),
    ('Pemilu', 'Oktober 2027', 3),
    ('LDKM & Makrab', 'Desember 2027', 4)
) as v(title, schedule_label, sort_order)
cross join lateral (
  select id from public.organization_periods where label = '2027' limit 1
) as p
where not exists (
  select 1 from public.work_programs w
  where w.period_id = p.id and w.title = v.title and w.deleted_at is null
);

-- ---------------------------------------------------------------------------
-- Dokumen: AD/ART HIMA 2027 (file dibundel di public/documents)
-- ---------------------------------------------------------------------------
insert into public.documents
  (title, description, category, file_path, file_size, mime_type, visibility, publish_status)
select
  'Anggaran Dasar dan Anggaran Rumah Tangga HIMA 2027',
  'Dokumen resmi Anggaran Dasar dan Anggaran Rumah Tangga HIMA ITB AAS Indonesia Tahun 2027, disahkan pada RAMA I.',
  'Dokumen Organisasi',
  'public:/documents/ad-art-hima-2027.pdf',
  767610,
  'application/pdf',
  'public',
  'published'
where not exists (
  select 1 from public.documents
  where file_path = 'public:/documents/ad-art-hima-2027.pdf' and deleted_at is null
);

-- ---------------------------------------------------------------------------
-- Pengaturan website
-- ---------------------------------------------------------------------------
insert into public.website_settings (key, value) values
  ('site_description', to_jsonb('Portal resmi Himpunan Mahasiswa (HIMA) ITB AAS Indonesia menjadi ruang kolaborasi, pengembangan potensi, dan penyaluran aspirasi mahasiswa.'::text)),
  ('instagram_url', to_jsonb('https://www.instagram.com/hima_itbaas/'::text)),
  ('campus_url', to_jsonb('https://itbaas.ac.id/'::text)),
  ('contact_email', to_jsonb(''::text)),
  ('contact_phone', to_jsonb(''::text)),
  ('address', to_jsonb('Jl. Slamet Riyadi 361, Windan, Makamhaji, Kartasura, Sukoharjo'::text))
on conflict (key) do nothing;
