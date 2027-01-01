import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cn, formatDateTime } from "@/lib/utils";
import type { ActivityStatus, ContentStatus } from "@/types/content";
import { ActivityStatusBadge, ContentStatusBadge } from "@/components/ui/Badge";
import {
  AdminHeader,
  AdminTable,
  Panel,
  TableEmpty,
  adminBtnPrimary,
} from "@/components/admin/ui";

export const metadata: Metadata = { title: "Kalender Kegiatan" };
export const dynamic = "force-dynamic";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

// Senin–Minggu
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const STATUS_DOT: Record<ActivityStatus, string> = {
  planned: "bg-sun",
  ongoing: "bg-info",
  completed: "bg-success",
  cancelled: "bg-danger",
};

interface CalendarEvent {
  id: string;
  title: string;
  slug: string;
  start_at: string;
  end_at: string | null;
  location: string | null;
  event_status: ActivityStatus;
  publish_status: ContentStatus;
  deleted_at: string | null;
}

function jakartaMonthKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  return `${map.year}-${map.month}`;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const date = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function jakartaDayKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  return `${map.year}-${map.month}-${map.day}`;
}

function jakartaTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export default async function AdminKalenderPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>;
}) {
  await requireStaff();
  const sp = await searchParams;
  const monthParam = sp.bulan && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.bulan) ? sp.bulan : null;
  const monthKey = monthParam ?? jakartaMonthKey();
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;

  const monthStartIso = new Date(`${monthKey}-01T00:00:00+07:00`).toISOString();
  const nextKey = shiftMonth(monthKey, 1);
  const nextMonthIso = new Date(`${nextKey}-01T00:00:00+07:00`).toISOString();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Kalender Kegiatan" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  const { data } = await supabase
    .from("events")
    .select(
      "id, title, slug, start_at, end_at, location, event_status, publish_status, deleted_at",
    )
    .is("deleted_at", null)
    .gte("start_at", monthStartIso)
    .lt("start_at", nextMonthIso)
    .order("start_at", { ascending: true });

  const events = (data ?? []) as CalendarEvent[];

  const eventsByDay = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const key = jakartaDayKey(event.start_at);
    eventsByDay.set(key, [...(eventsByDay.get(key) ?? []), event]);
  }

  // Susun kisi kalender (Senin sebagai hari pertama).
  const firstWeekday = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const todayKey = jakartaDayKey(new Date().toISOString());

  const cells = Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - firstWeekday + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) return null;
    const dayKey = `${monthKey}-${String(dayNumber).padStart(2, "0")}`;
    return { dayNumber, dayKey, events: eventsByDay.get(dayKey) ?? [] };
  });

  const prevMonth = shiftMonth(monthKey, -1);
  const nextMonth = shiftMonth(monthKey, 1);
  const currentMonth = jakartaMonthKey();

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Kalender Kegiatan"
        description="Tampilan bulanan agenda HIMA berdasarkan waktu mulai kegiatan (WIB). Klik kegiatan untuk membuka halaman edit."
        actions={
          <Link href="/admin/kegiatan/baru" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah kegiatan
          </Link>
        }
      />

      <Panel className="mb-6">
        <div className="flex flex-col gap-3 border-b-2 border-dashed border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 className="font-display text-2xl leading-none text-ink">
              {MONTH_NAMES[monthIndex]} {year}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/kalender?bulan=${prevMonth}`}
              aria-label={`Bulan sebelumnya: ${MONTH_NAMES[Number(prevMonth.slice(5)) - 1]} ${prevMonth.slice(0, 4)}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-ink/10 text-ink transition-colors hover:border-ink"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            {monthKey !== currentMonth ? (
              <Link
                href="/admin/kalender"
                className="inline-flex h-9 items-center rounded-2xl border-2 border-ink/10 px-3 eyebrow text-muted transition-colors hover:border-ink hover:text-ink"
              >
                Bulan ini
              </Link>
            ) : null}
            <Link
              href={`/admin/kalender?bulan=${nextMonth}`}
              aria-label={`Bulan berikutnya: ${MONTH_NAMES[Number(nextMonth.slice(5)) - 1]} ${nextMonth.slice(0, 4)}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border-2 border-ink/10 text-ink transition-colors hover:border-ink"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b-2 border-dashed border-line bg-mist/60">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="px-1 py-2.5 text-center eyebrow text-muted"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {cells.map((cell, index) => {
            if (!cell) {
              return (
                <div
                  key={`empty-${index}`}
                  className="min-h-[104px] border-b border-r border-line bg-mist/30 last:border-r-0"
                  aria-hidden="true"
                />
              );
            }
            const isToday = cell.dayKey === todayKey;
            return (
              <div
                key={cell.dayKey}
                className={cn(
                  "min-h-[104px] border-b border-r border-line p-1.5 sm:p-2",
                  isToday && "bg-sun-soft/50",
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "inline-flex h-6 min-w-6 items-center justify-center px-1 font-mono text-xs",
                      isToday ? "rounded-full bg-forest font-bold text-cream" : "text-muted",
                    )}
                  >
                    {cell.dayNumber}
                  </span>
                  {cell.events.length > 0 ? (
                    <span className="font-mono text-[9px] text-muted">{cell.events.length}</span>
                  ) : null}
                </div>
                {cell.events.length > 0 ? (
                  <ul className="mt-1 space-y-1">
                    {cell.events.slice(0, 3).map((event) => (
                      <li key={event.id}>
                        <Link
                          href={`/admin/kegiatan/${event.id}`}
                          title={`${event.title} · ${jakartaTime(event.start_at)} WIB`}
                          className="flex items-start gap-1.5 rounded-xs px-1 py-0.5 text-[11px] leading-tight text-ink transition-colors hover:bg-mist"
                        >
                          <span
                            className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[event.event_status])}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{event.title}</span>
                            <span className="block font-mono text-[9px] text-muted">
                              {jakartaTime(event.start_at)}
                              {event.publish_status !== "published" ? " · draft" : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                    {cell.events.length > 3 ? (
                      <li className="px-1 font-mono text-[9px] text-muted">
                        +{cell.events.length - 3} lainnya
                      </li>
                    ) : null}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-dashed border-line px-5 py-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sun" aria-hidden="true" />
            Direncanakan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-info" aria-hidden="true" />
            Berlangsung
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
            Selesai
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
            Dibatalkan
          </span>
        </div>
      </Panel>

      <Panel>
        <div className="border-b-2 border-dashed border-line px-5 py-4">
          <h2 className="font-display text-xl leading-none text-ink">
            Daftar kegiatan · {MONTH_NAMES[monthIndex]} {year}
          </h2>
          <p className="mt-1.5 text-sm text-muted">{events.length} kegiatan dimulai pada bulan ini.</p>
        </div>
        <AdminTable head={["Kegiatan", "Waktu mulai", "Status", "Publikasi", "Aksi"]}>
          {events.length === 0 ? (
            <TableEmpty colSpan={5}>
              Tidak ada kegiatan pada bulan {MONTH_NAMES[monthIndex]} {year}.
            </TableEmpty>
          ) : (
            events.map((event) => (
              <tr key={event.id} className="align-top">
                <td className="max-w-[320px] px-4 py-3.5">
                  <p className="font-medium leading-snug text-ink">{event.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{event.location ?? "Lokasi belum diisi"}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                  {formatDateTime(event.start_at)} WIB
                </td>
                <td className="px-4 py-3.5">
                  <ActivityStatusBadge status={event.event_status} />
                </td>
                <td className="px-4 py-3.5">
                  <ContentStatusBadge status={event.publish_status} />
                </td>
                <td className="px-4 py-3.5">
                  <Link
                    href={`/admin/kegiatan/${event.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Link>
                </td>
              </tr>
            ))
          )}
        </AdminTable>
      </Panel>
    </>
  );
}
