# Portal Resmi HIMA ITB AAS Indonesia

Situs resmi Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia beserta dashboard pengurus.
Dibangun dengan Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Lucide, dan Supabase
(Postgres + Auth + Storage + RLS). Tipografi: Bricolage Grotesque (judul), Plus Jakarta Sans (isi), dan JetBrains Mono.
Animasi memakai CSS + IntersectionObserver tanpa pustaka animasi tambahan. Target deploy: Vercel.

- **Area publik**: Beranda, Tentang, Struktur, Program Kerja, Berita, Kegiatan, Galeri, Dokumen, Kontak.
- **Dashboard `/admin`**: Berita, Program Kerja, Kegiatan, Struktur Organisasi, Galeri, Dokumen, Kalender,
  Pengguna, Pengaturan Website, Log Aktivitas.
- **Peran**: `super_admin`, `admin`, `editor`. Pemeriksaan peran di server + RLS; kunci service role tidak
  pernah dikirim ke browser.

> **Kebijakan data**: seluruh nama, klaim, dan tanggal harus berasal dari sumber resmi yang terverifikasi
> (AD/ART HIMA 2027 → Instagram resmi `@hima_itbaas` → `itbaas.ac.id` → pengurus yang terkonfirmasi).
> Jangan mengarang data. Bila data belum ada, situs menampilkan keadaan kosong yang jujur, bukan konten fiktif.
> Situs juga tetap berjalan memakai data fallback terverifikasi saat environment Supabase belum diisi.

---

## 1. Prasyarat

- Node.js 20 LTS atau lebih baru (disarankan 22) dan npm.
- Akun Supabase (dimiliki organisasi, bukan akun pribadi) dengan paket gratis/pro.
- (Opsional, untuk backup lokal) `pg_dump` dari PostgreSQL client.

## 2. Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya (PowerShell: Copy-Item .env.example .env.local)
npm run dev
```

Buka `http://localhost:3000`. Dashboard di `http://localhost:3000/admin`.

Tanpa `.env.local`, area publik memakai data fallback terverifikasi dan `/admin/login` menampilkan panduan
konfigurasi.

## 3. Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase (Project Settings → API). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Anon/publishable key. Aman untuk browser karena dilindungi RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya (server) | **Rahasia** — hanya untuk manajemen pengguna, health-check DB, dan skrip backup. Jangan pernah diekspos ke browser atau memakai prefix `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | Ya | URL publik situs, mis. `https://hima-itbaas.vercel.app` atau domain kustom. Dipakai untuk redirect email auth, sitemap, Open Graph. |
| `SUPABASE_DB_URL` | Backup | Connection string Postgres (direct/session pooler) untuk `scripts/backup.mjs`. |
| `BACKUP_RETENTION_DAYS` | Opsional | 56–90 hari (8–12 minggu). Default `84`. |
| `BACKUP_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` | Opsional | Salinan arsip backup ke S3-compatible (Cloudflare R2 / AWS S3). |

Di Vercel, isi variabel pada **Project Settings → Environment Variables** (Production & Preview).

## 4. Menyiapkan Supabase

1. Buat proyek baru pada akun Supabase milik organisasi. Simpan kata sandi database di tempat aman.
2. Jalankan migrasi SQL secara berurutan melalui **SQL Editor** (salin-tempel isi file):
   1. `supabase/migrations/0001_schema.sql` — tabel, constraint, indeks, trigger `updated_at`.
   2. `supabase/migrations/0002_functions_rls.sql` — fungsi RBAC (`is_admin`, `is_super_admin`), trigger
      pendaftaran pengguna (`handle_new_user`), dan seluruh kebijakan RLS.
   3. `supabase/migrations/0003_storage.sql` — bucket `media` (publik, 10 MB), `documents` (publik, 50 MB),
      `private-documents` (privat, 50 MB) beserta kebijakannya.
   4. `supabase/migrations/0004_seed.sql` — seed peran, pengaturan website awal, periode `2027` aktif, dan
      dokumen AD/ART.
3. Atur **Authentication → URL Configuration**:
   - Site URL: `NEXT_PUBLIC_SITE_URL`.
   - Redirect URLs (tambahkan):
     - `http://localhost:3000/auth/callback`
     - `https://<domain-produksi>/auth/callback`
     - `http://localhost:3000/admin/reset-password` (dan versi produksi bila diperlukan)
4. Email undangan dan reset kata sandi memakai layanan SMTP bawaan Supabase. Untuk produksi, atur
   **Project Settings → Authentication → SMTP Settings** dengan pengirim resmi organisasi.
5. Dokumen AD/ART statis sudah dibundel di `public/documents/ad-art-hima-2027.pdf` dan tercatat di seed dengan
   path `public:/documents/ad-art-hima-2027.pdf`, sehingga dapat diunduh publik tanpa storage.

### Skema singkat

- `roles`, `profiles` (terhubung `auth.users`, berisi peran & status aktif).
- `organization_periods`, `organization_positions`, `organization_members` — struktur kepengurusan
  (satu periode aktif dijaga oleh indeks unik parsial `organization_periods_single_active_idx`).
- `associations` — informasi ekosistem HMP (fase 1: hanya tampil sebagai informasi, bukan pengelolaan).
- `news_categories`, `news`, `events`, `work_programs`, `gallery_albums`, `gallery_items`, `documents`.
- `activity_logs`, `website_settings`.
- Semua tabel konten memiliki `deleted_at` (soft delete / arsip). Hard delete hanya untuk Super Admin
  melalui dashboard dan tunduk pada RLS.

## 5. Membuat Super Admin pertama

Jalankan skrip berikut dari root proyek (membaca `.env.local` otomatis):

```bash
npm run create-admin -- --email admin@domain-organisasi.or.id --name "Nama Super Admin"
```

- Bila `--password` tidak diberikan, skrip membuat kata sandi sementara acak dan menampilkannya di terminal.
- Bila email sudah terdaftar di Supabase Auth, skrip menaikkan peran pengguna tersebut menjadi `super_admin`
  tanpa menghapus data.
- Setelah login, undang pengurus lain melalui `/admin/pengguna` (peran Editor/Admin/Super Admin).

## 6. Peran & Hak Akses

| Kemampuan | Editor | Admin | Super Admin |
| --- | --- | --- | --- |
| Membuat konten (draft / menunggu review) | Ya (milik sendiri) | Ya | Ya |
| Mempublikasikan / mengarsipkan konten | Tidak | Ya | Ya |
| Mengedit konten milik orang lain | Tidak | Ya | Ya |
| Struktur organisasi | Tidak | Ya | Ya |
| Dokumen privat | Tidak | Ya | Ya |
| Hapus permanen | Tidak | Tidak | Ya |
| Log aktivitas | Tidak | Ya | Ya |
| Manajemen pengguna & pengaturan website | Tidak | Tidak | Ya |
| Kalender kegiatan | Ya | Ya | Ya |

Penegakan berlapis: UI (menu disaring peran), server (`requireStaff`, `requireRole`, `requireActionStaff`,
validasi izin di setiap Server Action), dan database (RLS + fungsi `is_admin()` / `is_super_admin()`).
Server Action dan halaman admin tetap memeriksa ulang peran walaupun menu tidak ditampilkan.

## 7. Fitur Dashboard

- **Overview**: ringkasan jumlah konten, peringatan konten menunggu review, agenda mendatang, aktivitas terbaru.
- **Berita**: CRUD, kategori, unggah sampul (kompresi otomatis di browser), status publikasi, arsip & pulihkan.
- **Program Kerja**: CRUD, periode, status kegiatan, unggulan, urutan.
- **Kegiatan**: CRUD, jadwal WIB, lokasi, status kegiatan & publikasi, arsip.
- **Struktur Organisasi**: periode kepengurusan (satu aktif), jabatan per kelompok, anggota + foto formal.
- **Galeri**: album dan item (gambar terkompresi atau embed YouTube), arsip.
- **Dokumen**: unggah PDF/DOC/DOCX/XLS/XLSX (maks. 25 MB) ke bucket `documents` atau `private-documents`,
  tautan unduhan privat memakai signed URL 1 jam.
- **Kalender**: tampilan bulanan agenda dari `events.start_at` zona Asia/Jakarta.
- **Pengguna** (Super Admin): undang pengguna via email (`inviteUserByEmail`), ubah peran, aktif/nonaktif.
  Sistem mencegah menonaktifkan diri sendiri dan menjaga minimal satu Super Admin aktif.
- **Pengaturan Website** (Super Admin): deskripsi situs, Instagram, situs kampus, alamat, email, telepon.
- **Log Aktivitas** (Admin+): riwayat tindakan dengan filter aksi dan paginasi.

Catatan teknis: unggah gambar dilakukan langsung dari browser ke bucket `media` menggunakan sesi pengguna
(RLS storage), lalu URL publik disimpan melalui Server Action. Batas body Server Action dinaikkan ke 30 MB
di `next.config.ts` untuk dokumen 25 MB.

## 8. Backup & Restore

### 8.1 Backup mingguan otomatis

Workflow `.github/workflows/backup.yml` berjalan setiap Senin 02:00 WIB (Minggu 19:00 UTC) dan dapat
dijalankan manual lewat **Actions → Backup Mingguan & Keep-Alive → Run workflow**.

Secrets GitHub yang perlu diisi (Settings → Secrets and variables → Actions):

- `SUPABASE_DB_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SITE_URL` (untuk keep-alive, mis. `https://hima-itbaas.vercel.app`)
- Opsional: `BACKUP_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`

Setiap eksekusi:

1. `pg_dump` seluruh database ke `backups/hima-backup-YYYY-MM-DD/database.sql` (schema, data, RLS, fungsi).
2. Mengunduh seluruh objek bucket `media`, `documents`, `private-documents` secara rekursif.
3. Membuat arsip `backups/hima-backup-YYYY-MM-DD.tar.gz` dan mengunggahnya sebagai artifact GitHub Actions
   dengan retensi **84 hari (12 minggu)** — dapat diubah 56–84 hari (8–12 minggu) di workflow.
4. Opsional menyalin arsip ke S3/R2 (`BACKUP_S3_BUCKET`) untuk retensi jangka lebih panjang.
5. Menghapus arsip lokal yang lebih tua dari `BACKUP_RETENTION_DAYS`.

Menjalankan backup manual di komputer sendiri (perlu `pg_dump` terpasang):

```bash
npm run backup
```

### 8.2 Restore (pemulihan bencana)

Siapkan proyek Supabase baru/kosong (atau pastikan backup sebelum menimpa proyek berjalan).

1. Unduh dan ekstrak arsip:
   ```bash
   tar -xzf hima-backup-YYYY-MM-DD.tar.gz
   ```
2. Pulihkan database:
   ```bash
   psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f database.sql
   ```
   Pastikan ekstensi `pgcrypto`/`uuid-ossp` yang dipakai skema tersedia (sudah termasuk di perintah dump).
3. Pulihkan Storage:
   - Buat ulang bucket `media`, `documents`, `private-documents` dengan properti yang sama seperti di
     `0003_storage.sql` (public/privat, batas ukuran, MIME). Menjalankan ulang `0003_storage.sql` setelah
     restore SQL biasanya sudah cukup karena bucket tersimpan di schema `storage`.
   - Unggah isi folder `storage/media`, `storage/documents`, `storage/private-documents` ke bucket
     masing-masing melalui Dashboard Supabase (Storage → bucket → Upload) atau Supabase CLI
     (`supabase storage cp -r storage/media ss:///media`).
4. Periksa **Authentication → Users**: pengguna di `auth.users` ikut dipulihkan oleh dump; pastikan
   konfigurasi SMTP dan Redirect URL sudah diatur ulang di proyek baru.
5. Perbarui environment Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`) bila proyek Supabase berganti, lalu redeploy.
6. Verifikasi: buka `/`, `/admin/login`, login Super Admin, cek `/api/health`, cek beberapa konten & dokumen.
7. Uji restore secara berkala (mis. tiap 3 bulan) ke proyek staging agar prosedur tidak usang.

## 9. Keep-Alive & Health Check

- Endpoint `GET /api/health` mengembalikan JSON `{ status, database, timestamp, latency_ms }` tanpa membocorkan
  rahasia. Status `200` bila sehat, `503` bila database tidak terjangkau.
- Workflow backup juga memanggil `/api/health` setiap minggu (job `keep-alive`) agar proyek Supabase gratis
  tidak tertunda karena inaktivitas 7 hari.
- Dapat dipakai layanan uptime monitoring eksternal (UptimeRobot, Better Stack, dsb.) dengan URL
  `https://<domain>/api/health`.

## 10. Deploy ke Vercel

1. Push repositori ke GitHub (pastikan `.env.local` dan `backups/` tidak ikut ter-commit — sudah ada di `.gitignore`).
2. Import repositori di Vercel, framework terdeteksi otomatis Next.js.
3. Isi environment variables pada Vercel (lihat bagian 3). `NEXT_PUBLIC_SITE_URL` harus URL produksi.
4. Deploy. Setelah domain final diketahui, perbarui `NEXT_PUBLIC_SITE_URL`, Redirect URL Supabase, dan
   secret `SITE_URL` di GitHub.
5. Jalankan `npm run build` secara lokal bila ingin memverifikasi sebelum push.

## 11. Struktur Repositori

```
src/
  app/
    (public)/          halaman publik
    admin/             login, lupa/reset kata sandi, dashboard (route group (dashboard))
    api/health/        health-check
    auth/callback/     pertukaran kode email Supabase
    sitemap.ts, robots.ts
  components/
    admin/             AdminShell, FormParts, ui, AuthForms
    public/            SiteHeader, SiteFooter, cards, GalleryGrid, Markdown
    ui/                Badge, EmptyState, PageHeader, Pagination, Reveal, SectionHeading
  lib/
    supabase/          klien public, server, browser, admin (service role)
    queries/public.ts  pembacaan publik (anon, tanpa cookie)
    validators.ts      skema zod
    auth.ts, permissions.ts, activity.ts, form.ts, storage.ts, utils.ts
    verified-data.ts, constants.ts
  proxy.ts             penyegaran sesi Supabase & proteksi /admin (Next 16)
  types/content.ts
supabase/migrations/   0001–0004
scripts/               create-super-admin.mjs, backup.mjs
.github/workflows/     backup.yml
public/                logo, PDF AD/ART
```

## 12. Checklist Serah Terima

- [ ] Proyek Supabase milik organisasi dibuat dan keempat migrasi dijalankan.
- [ ] Redirect URL auth & SMTP resmi dikonfigurasi.
- [ ] Variabel lingkungan terisi di Vercel dan `.env.local` lokal.
- [ ] Super Admin pertama dibuat dan kata sandi sementara diganti.
- [ ] Pengurus diundang dengan peran sesuai; minimal 2 Super Admin aktif disarankan.
- [ ] Pengaturan Website diisi (email/telepon resmi bila sudah tersedia).
- [ ] Konten awal (berita, kegiatan, program, galeri, struktur) diisi dari data terverifikasi.
- [ ] Secrets GitHub Actions diisi dan workflow backup diuji manual.
- [ ] Uji restore ke proyek staging berhasil.
- [ ] `/api/health` dipantau.
- [ ] Kepemilikan akun Vercel, Supabase, GitHub, dan domain dialihkan/dicatat atas nama organisasi.

## 13. Catatan & Batasan Fase 1

- Fokus pengelolaan pada HIMA pusat. HMP (himpunan mahasiswa program studi) hanya ditampilkan sebagai
  informasi ekosistem di halaman Tentang; belum ada manajemen HMP di dashboard.
- Visi/misi, sejarah naratif, dan nama pengurus selain yang tercantum pada AD/ART belum tersedia; halaman
  terkait menampilkan data terverifikasi saja atau keadaan kosong dengan ajakan menghubungi Instagram resmi.
- Kontak email/telepon resmi belum ditetapkan; biarkan kosong di Pengaturan sampai ada data resmi.
- Unggahan dokumen dibatasi 25 MB per berkas melalui Server Action. Untuk berkas lebih besar, unggah manual
  melalui Dashboard Supabase Storage lalu hubungkan.
