-- ============================================================================
-- HIMA ITB AAS Indonesia — Seed data terverifikasi
-- 0004_seed.sql
-- Data organisasi bersumber dari AD/ART HIMA 2027 dan Susunan Kepengurusan
-- HIMA ITB AAS Indonesia Periode 2026/2027. Tidak ada nama, angka, atau klaim
-- yang ditambahkan tanpa sumber.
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
-- Periode, jabatan, dan pengurus terverifikasi (2026/2027)
-- ---------------------------------------------------------------------------
do $$
declare
  v_period_id uuid;
begin
  insert into public.organization_periods (label, is_active)
  values ('2026/2027', true)
  on conflict (label) do update
    set label = excluded.label
  returning id into v_period_id;

  if not exists (
    select 1 from public.organization_positions
    where period_id = v_period_id and deleted_at is null
  ) then
    insert into public.organization_positions (period_id, title, group_name, sort_order) values
      (v_period_id, 'Ketua HIMA', 'Pimpinan', 1),
      (v_period_id, 'Wakil Ketua HIMA', 'Pimpinan', 2),
      (v_period_id, 'Sekretaris', 'Badan Pengurus Harian', 3),
      (v_period_id, 'Bendahara', 'Badan Pengurus Harian', 4),
      (v_period_id, 'Humas', 'Badan Pengurus Harian', 5),
      (v_period_id, 'PDD', 'Badan Pengurus Harian', 6),
      (v_period_id, 'FORMASI', 'Himpunan Mahasiswa Program Studi (HMP)', 7),
      (v_period_id, 'HIMEJ', 'Himpunan Mahasiswa Program Studi (HMP)', 8),
      (v_period_id, 'HMP DP', 'Himpunan Mahasiswa Program Studi (HMP)', 9),
      (v_period_id, 'HIPMA HUKUM', 'Himpunan Mahasiswa Program Studi (HMP)', 10),
      (v_period_id, 'HMP SE', 'Himpunan Mahasiswa Program Studi (HMP)', 11),
      (v_period_id, 'HIMATIKA', 'Himpunan Mahasiswa Program Studi (HMP)', 12);
  end if;

  insert into public.organization_members
    (period_id, position_id, full_name, nim, responsibility, sort_order)
  select v_period_id, p.id, m.full_name, m.nim, m.responsibility, m.sort_order
  from (
    values
      -- HIMA
      ('Ketua HIMA', 'Reyhan Oscar Syah Putra', '2024SM037', null, 1),
      ('Wakil Ketua HIMA', 'Abdul Rhohmad', '2025SEK12', null, 1),
      ('Sekretaris', 'Dinar Wuri Pertiwi', '2025SAK11', null, 1),
      ('Sekretaris', 'Katarina Jessica Agni Saputri', '2026SMK04', null, 2),
      ('Bendahara', 'Arum Diah Readiningsih', '2025SAK07', null, 1),
      ('Bendahara', 'Azka Agustina', '2026SH004', null, 2),
      ('Humas', 'Fany Nur Zabrina', '2024SMK02', null, 1),
      ('Humas', 'Sofia Hendrawati Majid', '2025DPK12', null, 2),
      ('Humas', 'Miftahul Zulfan Ramadhan', '2026SIK17', null, 3),
      ('PDD', 'Baety Nurwafiq Aziza', '2025SIK10', null, 1),
      ('PDD', 'Farrel Kumara Hermawan', '2024SI016', null, 2),
      ('PDD', 'Arvandra Eka Pratama', '2025SIK01', null, 3),
      -- HMP
      ('FORMASI', 'Aurel Keysa Maharani', '2025SAK09', 'Koordinator', 1),
      ('FORMASI', 'Mariska Nurul Fatimah', '2025SAK14', null, 2),
      ('FORMASI', 'Ayyub Zulfikar', '2024SAK03', null, 3),
      ('HIMEJ', 'Intan Raviana Putri', '2025SMK03', 'Koordinator', 1),
      ('HIMEJ', 'Keysa Namira Putri Arinki', '2026SMK32', null, 2),
      ('HIMEJ', 'Sabilaa Murti Nurhasanah', '2026SMK43', null, 3),
      ('HIMEJ', 'Variska Cinta Aulia', '2026SMK63', null, 4),
      ('HIMEJ', 'Zaskia Adnan Dea', '2026SMK07', null, 5),
      ('HIMEJ', 'Tiara Indan Maharani', '2026SMK51', null, 6),
      ('HIMEJ', 'Fransiska Bella Indrayani', '2026SM017', null, 7),
      ('HIMEJ', 'Ika Dwi Lestari', '2025SMK02', null, 8),
      ('HIMEJ', 'Fany Nur Zabrina', '2024SMK02', null, 9),
      ('HMP DP', 'Shofita Dwi Yulistia Hidayati', '2026DPK08', 'Koordinator', 1),
      ('HMP DP', 'Ilmaniar Yana Rosita', '2026DPK05', null, 2),
      ('HMP DP', 'Doni Pradyta', '2026DPK04', null, 3),
      ('HMP DP', 'Sofia Hendrawati Majid', '2025DPK12', null, 4),
      ('HIPMA HUKUM', 'Nadia Sintia Bella', '2026SH011', 'Koordinator', 1),
      ('HIPMA HUKUM', 'Cleo Emma Audika', '2026SH005', null, 2),
      ('HIPMA HUKUM', 'Alya Jauza Nur Salma', '2026SH002', null, 3),
      ('HMP SE', 'Fatkhia Mahardhika', '2026SE003', 'Koordinator', 1),
      ('HMP SE', 'Mahmud Rifai', '2025SEK19', null, 2),
      ('HIMATIKA', 'Nicholas Eka Budi Dharma', '2025SIK17', 'Koordinator', 1),
      ('HIMATIKA', 'Bima Tegar Saputra', '2025SIK03', null, 2),
      ('HIMATIKA', 'Arvandra Eka Pratama', '2025SIK01', null, 3),
      ('HIMATIKA', 'Farrel Kumara Hermawan', '2024SI016', null, 4),
      ('HIMATIKA', 'Mayasir Labaika Setia', '2025SI009', null, 5),
      ('HIMATIKA', 'Baety Nurwafiq Aziza', '2025SIK10', null, 6)
  ) as m(position_title, full_name, nim, responsibility, sort_order)
  join public.organization_positions p
    on p.period_id = v_period_id
   and p.title = m.position_title
   and p.deleted_at is null
  where not exists (
    select 1 from public.organization_members om
    where om.period_id = v_period_id
      and om.position_id = p.id
      and om.full_name = m.full_name
      and om.deleted_at is null
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- Ekosistem HMP
-- ---------------------------------------------------------------------------
insert into public.associations (name, full_name, slug, logo_url, sort_order)
select v.name, v.full_name, v.slug, v.logo_url, v.sort_order
from (
  values
    ('FORMASI', 'Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi', 'formasi', '/images/hmp/formasi.webp', 1),
    ('HIMEJ', 'Himpunan Mahasiswa Program Studi S1 Manajemen', 'himej', '/images/hmp/himej.webp', 2),
    ('HMP Ekonomi Syariah', 'Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah', 'hmp-ekonomi-syariah', '/images/hmp/hmp-ekonomi-syariah.webp', 3),
    ('HMP Kebijakan dan Manajemen Pajak', 'Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak', 'hmp-kebijakan-manajemen-pajak', '/images/hmp/hmp-kebijakan-manajemen-pajak.webp', 4),
    ('HIMATIKA', 'Himpunan Mahasiswa Program Studi S1 Informatika', 'himatika', '/images/hmp/himatika.webp', 5),
    ('HIPMA HUKUM', 'Himpunan Mahasiswa Program Studi S1 Hukum', 'hipma-hukum', '/images/hmp/hipma-hukum.webp', 6)
) as v(name, full_name, slug, logo_url, sort_order)
where not exists (
  select 1 from public.associations a
  where a.slug = v.slug and a.deleted_at is null
);

-- ---------------------------------------------------------------------------
-- Program kerja HIMA 2027 (lampiran Program Kerja AD/ART)
-- ---------------------------------------------------------------------------
insert into public.work_programs
  (period_id, title, description, schedule_label, program_status, publish_status, is_featured, sort_order)
select p.id, v.title, v.description, v.schedule_label, 'planned', 'published', true, v.sort_order
from (
  values
    ('Webinar FEB', 'Agenda HMP FEB (Fakultas Ekonomi dan Bisnis).', 'April 2027', 1),
    ('Baksos', 'Agenda HMP FEB (Fakultas Ekonomi dan Bisnis).', 'Mei 2027', 2),
    ('E-Sport', 'Agenda HMP Informatika (HIMATIKA).', 'Juli 2027', 3),
    ('Bazar', null, 'Agustus 2027', 4),
    ('Open Recruitment (OPREC)', null, 'Agustus 2027', 5),
    ('Pemilu', null, 'Oktober 2027', 6),
    ('Seminar Ekonomi Syariah', 'Agenda HMP Ekonomi Syariah.', 'November 2027', 7),
    ('LDKM & Makrab', null, 'Desember 2027', 8)
) as v(title, description, schedule_label, sort_order)
cross join lateral (
  select id from public.organization_periods where label = '2026/2027' limit 1
) as p
where not exists (
  select 1 from public.work_programs w
  where w.period_id = p.id and w.title = v.title and w.deleted_at is null
);

-- ---------------------------------------------------------------------------
-- Dokumen: tidak ada dokumen publik yang di-seed; arsip dikelola lewat /admin/dokumen.
-- ---------------------------------------------------------------------------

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
