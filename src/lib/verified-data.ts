import type { PublicStructure } from "@/types/content";

/**
 * Data organisasi yang terverifikasi dari AD/ART HIMA 2027.
 * Jangan menambah nama, jabatan, atau klaim yang belum dikonfirmasi pengurus.
 */

export const ORGANIZATION_FUNCTIONS = [
  "Wadah pemberdayaan mahasiswa Institut Teknologi Bisnis AAS Indonesia.",
  "Wadah untuk menyalurkan aspirasi dan partisipasi mahasiswa Institut Teknologi Bisnis AAS Indonesia.",
  "Wadah pengembangan keilmuan.",
  "Sarana komunikasi dan pemersatu mahasiswa Institut Teknologi Bisnis AAS Indonesia.",
  "Wadah pengembangan minat dan bakat mahasiswa Institut Teknologi Bisnis AAS Indonesia.",
];

export const ORGANIZATION_GOALS = [
  "Menjalankan ketetapan Garis-garis Besar Haluan Kerja HIMA.",
  "Membuat program kerja HIMA.",
  "Melaksanakan koordinasi dengan BEM atas program kerja yang ada.",
  "Membuat laporan pertanggungjawaban dan menyerahkan ke BEM dan Wakil Rektor III bidang kemanusiaan melalui kemahasiswaan.",
  "Menyusun dan melaksanakan program kegiatan dengan anggaran yang telah ditetapkan Institut Teknologi Bisnis AAS Indonesia untuk periode 1 tahun anggaran.",
  "Menampung serta memperjuangkan hak dan aspirasi mahasiswa baik dalam bidang akademik maupun kesejahteraan mahasiswa.",
];

export const ORGANIZATION_BASIS = [
  "Surat keputusan rektor ITB AAS Indonesia.",
  "Tri Dharma Perguruan Tinggi.",
];

export const LOGO_MEANING = [
  {
    element: "Sayap",
    meaning:
      "Sayap yang mengembang siap terbang ke angkasa melambangkan dinamika dan semangat untuk menjunjung tinggi nama baik organisasi.",
  },
  {
    element: "Lampu",
    meaning:
      "Lampu yang bersinar melambangkan imajinasi dan ide dalam kreativitas yang tidak padam dengan proses kerja keras dan pantang menyerah.",
  },
  {
    element: "Buku",
    meaning: "Buku melambangkan ilmu pengetahuan yang senantiasa berkembang.",
  },
  {
    element: "Warna dasar hitam",
    meaning:
      "Melambangkan sesuatu yang mengikat, keseimbangan yang netral, serta menunjukkan kekuatan solidaritas dan ketegasan suatu organisasi.",
  },
  {
    element: "Tulisan HIMA",
    meaning: "Melambangkan identitas bagi sebuah organisasi Himpunan Mahasiswa.",
  },
  {
    element: "Lingkaran",
    meaning:
      "Melambangkan suatu komunitas, integritas, kesempurnaan, konsentrasi, ketepatan, dan target.",
  },
  {
    element: "Lingkaran putih bertuliskan nama organisasi",
    meaning:
      "Menjadi wadah organisasi dan identitas dari Himpunan Mahasiswa Institut Teknologi Bisnis AAS Indonesia.",
  },
];

export const ASSOCIATIONS = [
  {
    name: "FORMASI",
    full_name: "Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi",
    program: "S1 Akuntansi & D3 Akuntansi",
    slug: "formasi",
  },
  {
    name: "HMP Ekonomi Syariah",
    full_name: "Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah",
    program: "S1 Ekonomi Syariah",
    slug: "hmp-ekonomi-syariah",
  },
  {
    name: "HMP Kebijakan dan Manajemen Pajak",
    full_name: "Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak",
    program: "D4 Kebijakan dan Manajemen Pajak",
    slug: "hmp-kebijakan-manajemen-pajak",
  },
  {
    name: "HIMATIKA",
    full_name: "Himpunan Mahasiswa Program Studi S1 Informatika",
    program: "S1 Informatika",
    slug: "himatika",
  },
  {
    name: "HIPMA HUKUM",
    full_name: "Himpunan Mahasiswa Program Studi S1 Hukum",
    program: "S1 Hukum",
    slug: "hipma-hukum",
  },
];

export const VERIFIED_PROGRAMS = [
  {
    title: "Bazar",
    schedule_label: "Agustus 2027",
    program_status: "planned" as const,
    sort_order: 1,
  },
  {
    title: "Open Recruitment (OPREC)",
    schedule_label: "Agustus 2027",
    program_status: "planned" as const,
    sort_order: 2,
  },
  {
    title: "Pemilu",
    schedule_label: "Oktober 2027",
    program_status: "planned" as const,
    sort_order: 3,
  },
  {
    title: "LDKM & Makrab",
    schedule_label: "Desember 2027",
    program_status: "planned" as const,
    sort_order: 4,
  },
];

type SeedPosition = {
  title: string;
  group_name: string;
  sort_order: number;
  member?: { full_name: string; nim?: string | null };
};

export const VERIFIED_POSITIONS: SeedPosition[] = [
  { title: "Wakil Rektor III (Bidang Kemahasiswaan)", group_name: "Pembina & Penasihat", sort_order: 1 },
  { title: "Kaprodi (Pembina HIMA)", group_name: "Pembina & Penasihat", sort_order: 2 },
  { title: "Badan Eksekutif Mahasiswa", group_name: "Pembina & Penasihat", sort_order: 3 },
  { title: "Demisioner (Penasihat)", group_name: "Pembina & Penasihat", sort_order: 4 },
  {
    title: "Ketua HIMA",
    group_name: "Pimpinan",
    sort_order: 5,
    member: { full_name: "Reyhan Oscar Syah Putra", nim: "2024SM037" },
  },
  { title: "Wakil Ketua HIMA", group_name: "Pimpinan", sort_order: 6 },
  {
    title: "Sekretaris",
    group_name: "Badan Pengurus Harian",
    sort_order: 7,
    member: { full_name: "Dinar Wuri Pertiwi", nim: "2025SAK11" },
  },
  { title: "Bendahara", group_name: "Badan Pengurus Harian", sort_order: 8 },
  { title: "Humas", group_name: "Badan Pengurus Harian", sort_order: 9 },
  { title: "PDD", group_name: "Badan Pengurus Harian", sort_order: 10 },
  { title: "Bidang Pendidikan", group_name: "Badan Pengurus Harian", sort_order: 11 },
  { title: "Bidang Softskill", group_name: "Badan Pengurus Harian", sort_order: 12 },
  { title: "Divisi SDM dan Kemahasiswaan", group_name: "Divisi", sort_order: 13 },
  { title: "Divisi Pengabdian Masyarakat dan Kewirausahaan", group_name: "Divisi", sort_order: 14 },
  { title: "Divisi Pendidikan dan Minat Bakat", group_name: "Divisi", sort_order: 15 },
  { title: "Divisi Informasi dan Komunikasi (Media)", group_name: "Divisi", sort_order: 16 },
];

export const STRUCTURE_GROUP_ORDER = [
  "Pembina & Penasihat",
  "Pimpinan",
  "Badan Pengurus Harian",
  "Divisi",
];

export const FALLBACK_STRUCTURE: PublicStructure = {
  period_label: "2027",
  groups: STRUCTURE_GROUP_ORDER.map((groupTitle) => ({
    title: groupTitle,
    positions: VERIFIED_POSITIONS.filter((pos) => pos.group_name === groupTitle).map((pos, index) => ({
      id: `${groupTitle}-${index}`,
      title: pos.title,
      members: pos.member
        ? [
            {
              id: `${groupTitle}-${index}-member`,
              full_name: pos.member.full_name,
              nim: pos.member.nim ?? null,
              photo_url: null,
              responsibility: null,
            },
          ]
        : [],
    })),
  })),
};

export const SIGNATORIES = {
  place_and_date: "Sukoharjo, 31 Desember 2026",
  chair: { name: "Reyhan Oscar Syah Putra", nim: "2024SM037" },
  secretary: { name: "Dinar Wuri Pertiwi", nim: "2025SAK11" },
  rector: { name: "Dr. Darmanto, MM", nip: "196303121989011001" },
  vice_rector_iii: { name: "Yuwita Ariessa Pravasanti, SE., Msi", nidn: "0630038801" },
};
