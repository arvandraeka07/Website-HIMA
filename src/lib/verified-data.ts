import type { PublicStructure } from "@/types/content";

/**
 * Data organisasi yang terverifikasi dari AD/ART HIMA 2027 dan
 * Susunan Kepengurusan HIMA ITB AAS Indonesia Periode 2026/2027.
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

export const HMP_LOGOS: Record<string, string> = {
  formasi: "/images/hmp/formasi.webp",
  himej: "/images/hmp/himej.webp",
  "hmp-ekonomi-syariah": "/images/hmp/hmp-ekonomi-syariah.webp",
  "hmp-kebijakan-manajemen-pajak": "/images/hmp/hmp-kebijakan-manajemen-pajak.webp",
  himatika: "/images/hmp/himatika.webp",
  "hipma-hukum": "/images/hmp/hipma-hukum.webp",
};

export const ASSOCIATIONS = [
  {
    name: "FORMASI",
    full_name: "Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi",
    program: "S1 Akuntansi & D3 Akuntansi",
    slug: "formasi",
    logo: HMP_LOGOS.formasi,
  },
  {
    name: "HIMEJ",
    full_name: "Himpunan Mahasiswa Program Studi S1 Manajemen",
    program: "S1 Manajemen",
    slug: "himej",
    logo: HMP_LOGOS.himej,
  },
  {
    name: "HMP Ekonomi Syariah",
    full_name: "Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah",
    program: "S1 Ekonomi Syariah",
    slug: "hmp-ekonomi-syariah",
    logo: HMP_LOGOS["hmp-ekonomi-syariah"],
  },
  {
    name: "HMP Kebijakan dan Manajemen Pajak",
    full_name: "Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak",
    program: "D4 Kebijakan dan Manajemen Pajak",
    slug: "hmp-kebijakan-manajemen-pajak",
    logo: HMP_LOGOS["hmp-kebijakan-manajemen-pajak"],
  },
  {
    name: "HIMATIKA",
    full_name: "Himpunan Mahasiswa Program Studi S1 Informatika",
    program: "S1 Informatika",
    slug: "himatika",
    logo: HMP_LOGOS.himatika,
  },
  {
    name: "HIPMA HUKUM",
    full_name: "Himpunan Mahasiswa Program Studi S1 Hukum",
    program: "S1 Hukum",
    slug: "hipma-hukum",
    logo: HMP_LOGOS["hipma-hukum"],
  },
];

export const VERIFIED_PROGRAMS = [
  {
    title: "Webinar FEB",
    description: "Agenda HMP FEB (Fakultas Ekonomi dan Bisnis).",
    schedule_label: "April 2027",
    program_status: "planned" as const,
    sort_order: 1,
  },
  {
    title: "Baksos",
    description: "Agenda HMP FEB (Fakultas Ekonomi dan Bisnis).",
    schedule_label: "Mei 2027",
    program_status: "planned" as const,
    sort_order: 2,
  },
  {
    title: "E-Sport",
    description: "Agenda HMP Informatika (HIMATIKA).",
    schedule_label: "Juli 2027",
    program_status: "planned" as const,
    sort_order: 3,
  },
  {
    title: "Bazar",
    schedule_label: "Agustus 2027",
    program_status: "planned" as const,
    sort_order: 4,
  },
  {
    title: "Open Recruitment (OPREC)",
    schedule_label: "Agustus 2027",
    program_status: "planned" as const,
    sort_order: 5,
  },
  {
    title: "Pemilu",
    schedule_label: "Oktober 2027",
    program_status: "planned" as const,
    sort_order: 6,
  },
  {
    title: "Seminar Ekonomi Syariah",
    description: "Agenda HMP Ekonomi Syariah.",
    schedule_label: "November 2027",
    program_status: "planned" as const,
    sort_order: 7,
  },
  {
    title: "LDKM & Makrab",
    schedule_label: "Desember 2027",
    program_status: "planned" as const,
    sort_order: 8,
  },
];

type SeedMember = { full_name: string; nim?: string | null };

type SeedPosition = {
  title: string;
  group_name: string;
  sort_order: number;
  members: SeedMember[];
};

/** Susunan Kepengurusan HIMA ITB AAS Indonesia Periode 2026/2027. */
export const VERIFIED_POSITIONS: SeedPosition[] = [
  {
    title: "Ketua HIMA",
    group_name: "Pimpinan",
    sort_order: 1,
    members: [{ full_name: "Reyhan Oscar Syah Putra", nim: "2024SM037" }],
  },
  {
    title: "Wakil Ketua HIMA",
    group_name: "Pimpinan",
    sort_order: 2,
    members: [{ full_name: "Abdul Rhohmad", nim: "2025SEK12" }],
  },
  {
    title: "Sekretaris",
    group_name: "Badan Pengurus Harian",
    sort_order: 3,
    members: [
      { full_name: "Dinar Wuri Pertiwi", nim: "2025SAK11" },
      { full_name: "Katarina Jessica Agni Saputri", nim: "2026SMK04" },
    ],
  },
  {
    title: "Bendahara",
    group_name: "Badan Pengurus Harian",
    sort_order: 4,
    members: [
      { full_name: "Arum Diah Readiningsih", nim: "2025SAK07" },
      { full_name: "Azka Agustina", nim: "2026SH004" },
    ],
  },
  {
    title: "Humas",
    group_name: "Badan Pengurus Harian",
    sort_order: 5,
    members: [
      { full_name: "Fany Nur Zabrina", nim: "2024SMK02" },
      { full_name: "Sofia Hendrawati Majid", nim: "2025DPK12" },
      { full_name: "Miftahul Zulfan Ramadhan", nim: "2026SIK17" },
    ],
  },
  {
    title: "PDD",
    group_name: "Badan Pengurus Harian",
    sort_order: 6,
    members: [
      { full_name: "Baety Nurwafiq Aziza", nim: "2025SIK10" },
      { full_name: "Farrel Kumara Hermawan", nim: "2024SI016" },
      { full_name: "Arvandra Eka Pratama", nim: "2025SIK01" },
    ],
  },
];

export const HMP_GROUP_NAME = "Himpunan Mahasiswa Program Studi (HMP)";

export const STRUCTURE_GROUP_ORDER = [
  "Pembina & Penasihat",
  "Pimpinan",
  "Badan Pengurus Harian",
  "Divisi",
  HMP_GROUP_NAME,
];

export interface VerifiedHmp {
  code: string;
  full_name: string;
  slug: string;
  members: Array<{ full_name: string; nim?: string | null; coordinator?: boolean }>;
}

/** Pengurus HMP berdasarkan Susunan Kepengurusan HIMA ITB AAS Indonesia 2026/2027. */
export const VERIFIED_HMP: VerifiedHmp[] = [
  {
    code: "FORMASI",
    full_name: "Himpunan Mahasiswa Program Studi S1 Akuntansi & D3 Akuntansi",
    slug: "formasi",
    members: [
      { full_name: "Aurel Keysa Maharani", nim: "2025SAK09", coordinator: true },
      { full_name: "Mariska Nurul Fatimah", nim: "2025SAK14" },
      { full_name: "Ayyub Zulfikar", nim: "2024SAK03" },
    ],
  },
  {
    code: "HIMEJ",
    full_name: "Himpunan Mahasiswa Program Studi S1 Manajemen",
    slug: "himej",
    members: [
      { full_name: "Intan Raviana Putri", nim: "2025SMK03", coordinator: true },
      { full_name: "Keysa Namira Putri Arinki", nim: "2026SMK32" },
      { full_name: "Sabilaa Murti Nurhasanah", nim: "2026SMK43" },
      { full_name: "Variska Cinta Aulia", nim: "2026SMK63" },
      { full_name: "Zaskia Adnan Dea", nim: "2026SMK07" },
      { full_name: "Tiara Indan Maharani", nim: "2026SMK51" },
      { full_name: "Fransiska Bella Indrayani", nim: "2026SM017" },
      { full_name: "Ika Dwi Lestari", nim: "2025SMK02" },
      { full_name: "Fany Nur Zabrina", nim: "2024SMK02" },
    ],
  },
  {
    code: "HMP DP",
    full_name: "Himpunan Mahasiswa Program Studi D4 Kebijakan dan Manajemen Pajak",
    slug: "hmp-kebijakan-manajemen-pajak",
    members: [
      { full_name: "Shofita Dwi Yulistia Hidayati", nim: "2026DPK08", coordinator: true },
      { full_name: "Ilmaniar Yana Rosita", nim: "2026DPK05" },
      { full_name: "Doni Pradyta", nim: "2026DPK04" },
      { full_name: "Sofia Hendrawati Majid", nim: "2025DPK12" },
    ],
  },
  {
    code: "HIPMA HUKUM",
    full_name: "Himpunan Mahasiswa Program Studi S1 Hukum",
    slug: "hipma-hukum",
    members: [
      { full_name: "Nadia Sintia Bella", nim: "2026SH011", coordinator: true },
      { full_name: "Cleo Emma Audika", nim: "2026SH005" },
      { full_name: "Alya Jauza Nur Salma", nim: "2026SH002" },
    ],
  },
  {
    code: "HMP SE",
    full_name: "Himpunan Mahasiswa Program Studi S1 Ekonomi Syariah",
    slug: "hmp-ekonomi-syariah",
    members: [
      { full_name: "Fatkhia Mahardhika", nim: "2026SE003", coordinator: true },
      { full_name: "Mahmud Rifai", nim: "2025SEK19" },
    ],
  },
  {
    code: "HIMATIKA",
    full_name: "Himpunan Mahasiswa Program Studi S1 Informatika",
    slug: "himatika",
    members: [
      { full_name: "Nicholas Eka Budi Dharma", nim: "2025SIK17", coordinator: true },
      { full_name: "Bima Tegar Saputra", nim: "2025SIK03" },
      { full_name: "Arvandra Eka Pratama", nim: "2025SIK01" },
      { full_name: "Farrel Kumara Hermawan", nim: "2024SI016" },
      { full_name: "Mayasir Labaika Setia", nim: "2025SI009" },
      { full_name: "Baety Nurwafiq Aziza", nim: "2025SIK10" },
    ],
  },
];

const CORE_STRUCTURE_GROUPS: PublicStructure["groups"] = STRUCTURE_GROUP_ORDER.filter(
  (groupTitle) => groupTitle !== HMP_GROUP_NAME,
)
  .map((groupTitle) => ({
    title: groupTitle,
    positions: VERIFIED_POSITIONS.filter((pos) => pos.group_name === groupTitle).map((pos, index) => ({
      id: `${groupTitle}-${index}`,
      title: pos.title,
      members: pos.members.map((member, memberIndex) => ({
        id: `${groupTitle}-${index}-member-${memberIndex}`,
        full_name: member.full_name,
        nim: member.nim ?? null,
        photo_url: null,
        responsibility: null,
      })),
    })),
  }))
  .filter((group) => group.positions.length > 0);

export const FALLBACK_STRUCTURE: PublicStructure = {
  period_label: "2026/2027",
  groups: [
    ...CORE_STRUCTURE_GROUPS,
    {
      title: HMP_GROUP_NAME,
      positions: VERIFIED_HMP.map((hmp, index) => ({
        id: `hmp-${hmp.slug}-${index}`,
        title: hmp.code,
        members: hmp.members.map((member, memberIndex) => ({
          id: `hmp-${hmp.slug}-${index}-member-${memberIndex}`,
          full_name: member.full_name,
          nim: member.nim ?? null,
          photo_url: null,
          responsibility: member.coordinator ? "Koordinator" : null,
        })),
      })),
    },
  ],
};

export const SIGNATORIES = {
  place_and_date: "Sukoharjo, 31 Desember 2026",
  chair: { name: "Reyhan Oscar Syah Putra", nim: "2024SM037" },
  secretary: { name: "Dinar Wuri Pertiwi", nim: "2025SAK11" },
  rector: { name: "Dr. Darmanto, MM", nip: "196303121989011001" },
  vice_rector_iii: { name: "Yuwita Ariessa Pravasanti, SE., Msi", nidn: "0630038801" },
};
