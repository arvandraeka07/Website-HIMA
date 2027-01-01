import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CalendarRange,
  FileText,
  History,
  Images,
  ListChecks,
  Newspaper,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can } from "@/lib/permissions";
import { ROLE_LABELS } from "@/lib/constants";
import { cn, formatDateTime, truncate } from "@/lib/utils";
import type { RoleName } from "@/types/content";
import { Panel } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

const ACTION_LABELS: Record<string, string> = {
  create: "menambahkan",
  update: "mengubah",
  publish: "mempublikasikan",
  soft_delete: "mengarsipkan",
  restore: "memulihkan",
  hard_delete: "menghapus permanen",
  activate: "mengaktifkan",
  invite: "mengundang pengguna",
  upload: "mengunggah",
  delete: "menghapus",
};

const ENTITY_LABELS: Record<string, string> = {
  news: "berita",
  news_category: "kategori berita",
  event: "kegiatan",
  work_program: "program kerja",
  gallery_album: "album galeri",
  gallery_item: "item galeri",
  document: "dokumen",
  organization_period: "periode kepengurusan",
  organization_position: "jabatan",
  organization_member: "anggota",
  website_settings: "pengaturan website",
  user: "pengguna",
};

function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

interface RecentLog {
  id: string;
  action: string;
  entity_type: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  actor: { full_name: string } | null;
}

interface UpcomingEvent {
  id: string;
  title: string;
  start_at: string;
  location: string | null;
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const profile = await requireStaff();
  const sp = await searchParams;
  const denied = sp.denied === "1";
  const isAdmin = can.manageAllContent(profile.role);
  const role: RoleName = profile.role;

  const supabase = await createSupabaseServerClient();

  const counts = {
    news: 0,
    newsPending: 0,
    eventsUpcoming: 0,
    programs: 0,
    albums: 0,
    documents: 0,
    members: 0,
    pendingTotal: 0,
  };
  let upcoming: UpcomingEvent[] = [];
  let recentLogs: RecentLog[] = [];

  if (supabase) {
    const nowIso = new Date().toISOString();
    const [
      newsCount,
      newsPending,
      eventsUpcoming,
      programsCount,
      albumsCount,
      documentsCount,
      membersCount,
      pendingNews,
      pendingEvents,
      pendingPrograms,
      pendingAlbums,
      upcomingRes,
      logsRes,
    ] = await Promise.all([
      supabase.from("news").select("id", { count: "exact", head: true }).is("deleted_at", null),
      supabase
        .from("news")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .eq("status", "pending_review"),
      supabase
        .from("events")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .gte("start_at", nowIso),
      supabase.from("work_programs").select("id", { count: "exact", head: true }).is("deleted_at", null),
      supabase.from("gallery_albums").select("id", { count: "exact", head: true }).is("deleted_at", null),
      supabase.from("documents").select("id", { count: "exact", head: true }).is("deleted_at", null),
      supabase
        .from("organization_members")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null),
      supabase
        .from("news")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .eq("status", "pending_review"),
      supabase
        .from("events")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .eq("publish_status", "pending_review"),
      supabase
        .from("work_programs")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .eq("publish_status", "pending_review"),
      supabase
        .from("gallery_albums")
        .select("id", { count: "exact", head: true })
        .is("deleted_at", null)
        .eq("publish_status", "pending_review"),
      supabase
        .from("events")
        .select("id, title, start_at, location")
        .is("deleted_at", null)
        .gte("start_at", nowIso)
        .order("start_at", { ascending: true })
        .limit(4),
      isAdmin
        ? supabase
            .from("activity_logs")
            .select("id, action, entity_type, metadata, created_at, actor:profiles(full_name)")
            .order("created_at", { ascending: false })
            .limit(7)
        : Promise.resolve({ data: [] as RecentLog[], error: null }),
    ]);

    counts.news = newsCount.count ?? 0;
    counts.newsPending = newsPending.count ?? 0;
    counts.eventsUpcoming = eventsUpcoming.count ?? 0;
    counts.programs = programsCount.count ?? 0;
    counts.albums = albumsCount.count ?? 0;
    counts.documents = documentsCount.count ?? 0;
    counts.members = membersCount.count ?? 0;
    counts.pendingTotal =
      (pendingNews.count ?? 0) +
      (pendingEvents.count ?? 0) +
      (pendingPrograms.count ?? 0) +
      (pendingAlbums.count ?? 0);
    upcoming = (upcomingRes.data ?? []) as UpcomingEvent[];
    recentLogs = (logsRes.data ?? []) as RecentLog[];
  }

  const stats = [
    { label: "Berita", value: counts.news, href: "/admin/berita", icon: Newspaper, note: "Semua status" },
    { label: "Kegiatan mendatang", value: counts.eventsUpcoming, href: "/admin/kegiatan", icon: CalendarDays, note: "Waktu mulai ≥ sekarang" },
    { label: "Program kerja", value: counts.programs, href: "/admin/program-kerja", icon: ListChecks, note: "Semua status" },
    { label: "Album galeri", value: counts.albums, href: "/admin/galeri", icon: Images, note: "Semua status" },
    { label: "Dokumen", value: counts.documents, href: "/admin/dokumen", icon: FileText, note: "Publik & privat" },
    { label: "Anggota struktur", value: counts.members, href: "/admin/struktur", icon: ShieldAlert, note: "Semua periode", adminOnly: true },
  ].filter((item) => !item.adminOnly || isAdmin);

  const quickLinks = [
    { href: "/admin/berita/baru", label: "Tulis berita", icon: Newspaper },
    { href: "/admin/kegiatan/baru", label: "Tambah kegiatan", icon: CalendarDays },
    { href: "/admin/program-kerja/baru", label: "Tambah program", icon: ListChecks },
    { href: "/admin/galeri/baru", label: "Buat album", icon: Images },
  ];

  return (
    <div>
      {denied ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>Anda tidak memiliki izin untuk membuka halaman tersebut. Menu yang tersedia disesuaikan dengan peran Anda.</p>
        </div>
      ) : null}

      <div className="mb-7 flex flex-col gap-4 border-b-2 border-dashed border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-forest">
            {greeting()}, {ROLE_LABELS[role]}
          </p>
          <h1 className="mt-1.5 font-display text-3xl leading-tight text-ink sm:text-4xl">
            {profile.full_name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {isAdmin
              ? "Pantau konten terbaru, aktivitas pengurus, dan agenda HIMA dari satu tempat."
              : "Kelola draf berita, kegiatan, program kerja, dan galeri yang Anda buat, lalu ajukan untuk review Admin."}
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-2 self-start rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-sm font-bold text-forest transition-colors hover:bg-forest hover:text-cream sm:self-auto"
        >
          Lihat situs publik
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {!supabase ? (
        <Panel className="mb-6 p-6 text-sm text-muted">
          Supabase belum dikonfigurasi. Isi <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> pada{" "}
          <code className="font-mono text-xs">.env.local</code> untuk mengaktifkan dashboard.
        </Panel>
      ) : null}

      {isAdmin && counts.pendingTotal > 0 ? (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border-2 border-warning/25 bg-warning-soft px-4 py-3.5 text-sm text-warning sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Ada <strong>{counts.pendingTotal}</strong> konten berstatus “Menunggu review” yang perlu
              ditinjau sebelum dipublikasikan.
            </span>
          </p>
          <Link
            href="/admin/berita?status=pending_review"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border-2 border-warning/50 px-3 py-1.5 eyebrow transition-colors hover:bg-warning hover:text-white sm:self-auto"
          >
            Tinjau berita
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border-2 border-ink/10 bg-paper p-5 shadow-[3px_4px_0_0_rgba(58,90,64,0.1)] transition-colors hover:border-forest"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-muted">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-4xl leading-none text-ink">{stat.value}</p>
                  {stat.note ? (
                    <p className="mt-2 text-xs text-muted">{stat.note}</p>
                  ) : null}
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-ink/10 text-forest transition-colors group-hover:border-forest group-hover:bg-sun-soft">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel>
            <div className="border-b-2 border-dashed border-line px-5 py-4">
              <h2 className="font-display text-2xl leading-none text-ink">Aksi cepat</h2>
              <p className="mt-1.5 text-sm text-muted">Mulai menulis atau menambahkan konten baru.</p>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-3 rounded-2xl border-2 border-ink/10 px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-forest hover:bg-sun-soft/40"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/10 bg-mist text-forest">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {link.label}
                    <Plus className="ml-auto h-4 w-4 text-muted" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </Panel>

          {isAdmin ? (
            <Panel>
              <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-line px-5 py-4">
                <div>
                  <h2 className="font-display text-2xl leading-none text-ink">Agenda mendatang</h2>
                  <p className="mt-1.5 text-sm text-muted">Kegiatan terdekat berdasarkan waktu mulai.</p>
                </div>
                <Link
                  href="/admin/kalender"
                  className="inline-flex shrink-0 items-center gap-1.5 eyebrow text-muted transition-colors hover:text-ink"
                >
                  <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
                  Kalender
                </Link>
              </div>
              {upcoming.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted">
                  Belum ada kegiatan mendatang yang tercatat di database.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {upcoming.map((event) => (
                    <li key={event.id}>
                      <Link
                        href={`/admin/kegiatan/${event.id}`}
                        className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-mist/50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-ink">
                            {event.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {formatDateTime(event.start_at)} WIB
                            {event.location ? ` · ${event.location}` : ""}
                          </span>
                        </span>
                        <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          ) : null}
        </div>

        <div className="space-y-6">
          {isAdmin ? (
            <Panel>
              <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-line px-5 py-4">
                <div>
                  <h2 className="font-display text-2xl leading-none text-ink">Aktivitas terbaru</h2>
                  <p className="mt-1.5 text-sm text-muted">Tindakan terakhir pengurus.</p>
                </div>
                <Link
                  href="/admin/log-aktivitas"
                  className="inline-flex shrink-0 items-center gap-1.5 eyebrow text-muted transition-colors hover:text-ink"
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  Semua
                </Link>
              </div>
              {recentLogs.length === 0 ? (
                <p className="px-5 py-6 text-sm text-muted">Belum ada aktivitas tercatat.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {recentLogs.map((log) => {
                    const actor = log.actor?.full_name ?? "Sistem";
                    const verb = ACTION_LABELS[log.action] ?? log.action;
                    const entity = ENTITY_LABELS[log.entity_type] ?? log.entity_type;
                    const detail =
                      typeof log.metadata?.title === "string"
                        ? log.metadata.title
                        : typeof log.metadata?.label === "string"
                          ? log.metadata.label
                          : typeof log.metadata?.full_name === "string"
                            ? log.metadata.full_name
                            : typeof log.metadata?.email === "string"
                              ? log.metadata.email
                              : null;
                    return (
                      <li key={log.id} className="px-5 py-3.5">
                        <p className="text-sm leading-snug text-ink">
                          <span className="font-medium">{actor}</span>{" "}
                          <span className="text-muted">{verb}</span> {entity}
                          {detail ? (
                            <>
                              {" "}
                              <span className="font-medium">“{truncate(detail, 60)}”</span>
                            </>
                          ) : null}
                        </p>
                        <p className="mt-1 eyebrow text-muted">
                          {formatDateTime(log.created_at)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          ) : null}

          <Panel
            className={cn(!isAdmin && "border-sun")}
            title={isAdmin ? "Alur kerja konten" : "Panduan Editor"}
          >
            <div className="space-y-3 px-5 py-4 text-sm leading-relaxed text-muted">
              <p>
                <strong className="font-semibold text-ink">Editor</strong> membuat draf dan mengajukan
                status “Menunggu review”. Editor hanya dapat mengubah konten miliknya yang masih draf
                atau menunggu review.
              </p>
              <p>
                <strong className="font-semibold text-ink">Admin</strong> meninjau, mempublikasikan,
                mengarsipkan, serta mengelola struktur, kategori, dan dokumen.
              </p>
              <p>
                <strong className="font-semibold text-ink">Super Admin</strong> mengelola pengguna,
                pengaturan website, dan penghapusan permanen.
              </p>
              <p className="border-t-2 border-dashed border-line pt-3 text-xs">
                Semua data harus berasal dari sumber resmi yang terverifikasi. Jangan mencantumkan
                nama, klaim, atau tanggal yang belum dikonfirmasi.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
