import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cn, formatDateTime, truncate } from "@/lib/utils";
import { AdminHeader, AdminTable, Panel, TableEmpty } from "@/components/admin/ui";
import { Pagination } from "@/components/ui/Pagination";

export const metadata: Metadata = { title: "Log Aktivitas" };
export const dynamic = "force-dynamic";

const PER_PAGE = 25;

const ACTION_LABELS: Record<string, string> = {
  create: "Tambah",
  update: "Ubah",
  publish: "Publikasikan",
  soft_delete: "Arsipkan",
  restore: "Pulihkan",
  hard_delete: "Hapus permanen",
  activate: "Aktifkan",
  invite: "Undang pengguna",
  upload: "Unggah",
  delete: "Hapus",
};

const ENTITY_LABELS: Record<string, string> = {
  news: "Berita",
  news_category: "Kategori berita",
  event: "Kegiatan",
  work_program: "Program kerja",
  gallery_album: "Album galeri",
  gallery_item: "Item galeri",
  document: "Dokumen",
  organization_period: "Periode kepengurusan",
  organization_position: "Jabatan",
  organization_member: "Anggota",
  website_settings: "Pengaturan website",
  user: "Pengguna",
};

const ACTION_TONES: Record<string, string> = {
  create: "border-success/25 bg-success-soft text-success",
  update: "border-info/25 bg-info-soft text-info",
  publish: "border-success/25 bg-success-soft text-success",
  activate: "border-success/25 bg-success-soft text-success",
  invite: "border-sun bg-sun-soft text-forest",
  soft_delete: "border-warning/30 bg-warning-soft text-warning",
  restore: "border-info/25 bg-info-soft text-info",
  hard_delete: "border-danger/20 bg-danger-soft text-danger",
  delete: "border-danger/20 bg-danger-soft text-danger",
};

interface LogRow {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  actor: { full_name: string } | null;
}

function metadataSummary(metadata: Record<string, unknown> | null): string {
  if (!metadata || Object.keys(metadata).length === 0) return "-";
  const parts: string[] = [];
  for (const [key, value] of Object.entries(metadata)) {
    if (value === null || value === undefined || value === "") continue;
    const text = typeof value === "string" ? value : JSON.stringify(value);
    parts.push(`${key}: ${text}`);
  }
  return parts.length > 0 ? truncate(parts.join(" · "), 140) : "-";
}

export default async function AdminLogAktivitasPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string; aksi?: string }>;
}) {
  await requireRole(["super_admin", "admin"]);
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.halaman ?? "1", 10) || 1);
  const actionFilter = (sp.aksi ?? "").trim();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Log Aktivitas" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  const from = (page - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;

  let query = supabase
    .from("activity_logs")
    .select(
      "id, actor_id, action, entity_type, entity_id, metadata, created_at, actor:profiles(full_name)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);
  if (actionFilter) query = query.eq("action", actionFilter);

  const { data, count, error } = await query;
  const logs = (data ?? []) as unknown as LogRow[];
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const makeHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (actionFilter) params.set("aksi", actionFilter);
    if (nextPage > 1) params.set("halaman", String(nextPage));
    const qs = params.toString();
    return qs ? `/admin/log-aktivitas?${qs}` : "/admin/log-aktivitas";
  };

  const filterOptions = [
    { value: "", label: "Semua aksi" },
    ...Object.entries(ACTION_LABELS).map(([value, label]) => ({ value, label })),
  ];

  return (
    <>
      <AdminHeader
        eyebrow="Sistem"
        title="Log Aktivitas"
        description="Catatan tindakan yang dilakukan pengurus di dashboard: publikasi, perubahan konten, pengelolaan struktur, pengguna, dan pengaturan. Log tidak dapat diubah atau dihapus dari dashboard."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {filterOptions.map((option) => {
          const active = actionFilter === option.value;
          const href = option.value
            ? `/admin/log-aktivitas?aksi=${option.value}`
            : "/admin/log-aktivitas";
          return (
            <Link
              key={option.value || "all"}
              href={href}
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                active
                  ? "rounded-full border-2 border-ink bg-forest text-cream"
                  : "rounded-full border-2 border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              {option.label}
            </Link>
          );
        })}
      </div>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-forest" aria-hidden="true" />
            <h2 className="font-display text-2xl leading-none text-ink">Riwayat aktivitas</h2>
          </div>
          <span className="eyebrow text-muted">
            {total} catatan · halaman {Math.min(page, totalPages)} dari {totalPages}
          </span>
        </div>

        {error ? (
          <p className="px-5 py-6 text-sm text-danger">Gagal memuat log aktivitas: {error.message}</p>
        ) : (
          <AdminTable head={["Waktu", "Pelaku", "Aksi", "Objek", "Rincian"]}>
            {logs.length === 0 ? (
              <TableEmpty colSpan={5}>
                {actionFilter
                  ? "Tidak ada aktivitas dengan filter aksi tersebut."
                  : "Belum ada aktivitas tercatat."}
              </TableEmpty>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-ink">
                    {log.actor?.full_name ?? (
                      <span className="text-muted">Sistem / pengguna dihapus</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center whitespace-nowrap rounded-xs border px-2 py-0.5 eyebrow",
                        ACTION_TONES[log.action] ?? "border-ink/10 bg-mist text-muted",
                      )}
                    >
                      {ACTION_LABELS[log.action] ?? log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-ink">
                    {ENTITY_LABELS[log.entity_type] ?? log.entity_type}
                  </td>
                  <td className="max-w-[340px] px-4 py-3.5 text-xs leading-relaxed text-muted">
                    {metadataSummary(log.metadata)}
                  </td>
                </tr>
              ))
            )}
          </AdminTable>
        )}
      </Panel>

      <Pagination page={page} totalPages={totalPages} makeHref={makeHref} className="mt-6" />
    </>
  );
}
