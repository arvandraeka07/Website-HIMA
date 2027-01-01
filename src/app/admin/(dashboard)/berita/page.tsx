import type { Metadata } from "next";
import Link from "next/link";
import {
  Archive,
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Tag,
  Trash2,
} from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can, canEditOwnedContent } from "@/lib/permissions";
import { cn, formatDateTime } from "@/lib/utils";
import type { ContentStatus } from "@/types/content";
import { ContentStatusBadge } from "@/components/ui/Badge";
import {
  AdminHeader,
  AdminTable,
  Panel,
  TableEmpty,
  adminBtnPrimary,
} from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/FormParts";
import { CategoryForm } from "./CategoryForm";
import {
  deleteCategoryAction,
  hardDeleteNewsAction,
  restoreNewsAction,
  softDeleteNewsAction,
} from "./actions";

export const metadata: Metadata = { title: "Berita" };

const FILTERS: Array<{ key: string; label: string }> = [
  { key: "aktif", label: "Aktif" },
  { key: "draft", label: "Draft" },
  { key: "pending_review", label: "Menunggu review" },
  { key: "published", label: "Dipublikasikan" },
  { key: "archived", label: "Diarsipkan" },
  { key: "sampah", label: "Terhapus" },
];

interface NewsRow {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  is_featured: boolean;
  published_at: string | null;
  updated_at: string;
  deleted_at: string | null;
  author_id: string | null;
  author: { full_name: string } | null;
  category: { name: string } | null;
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export default async function AdminBeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; pesan?: string }>;
}) {
  const profile = await requireStaff();
  const sp = await searchParams;
  const filter = FILTERS.some((item) => item.key === sp.filter) ? sp.filter! : "aktif";

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <>
        <AdminHeader title="Berita" />
        <Panel className="p-6 text-sm text-muted">Supabase belum dikonfigurasi.</Panel>
      </>
    );
  }

  let query = supabase
    .from("news")
    .select(
      "id, title, slug, status, is_featured, published_at, updated_at, deleted_at, author_id, author:profiles(full_name), category:news_categories(name)",
    )
    .order("updated_at", { ascending: false })
    .limit(100);

  if (filter === "sampah") {
    query = query.not("deleted_at", "is", null);
  } else {
    query = query.is("deleted_at", null);
    if (filter !== "aktif") query = query.eq("status", filter);
  }

  const [{ data: newsData }, { data: categoryData }] = await Promise.all([
    query,
    supabase
      .from("news_categories")
      .select("id, name, slug, description")
      .is("deleted_at", null)
      .order("name", { ascending: true }),
  ]);

  const rows = (newsData ?? []) as unknown as NewsRow[];
  const categories = (categoryData ?? []) as CategoryRow[];
  const manageCategories = can.manageCategories(profile.role);
  const isSuper = can.hardDelete(profile.role);
  const canRestore = can.manageAllContent(profile.role);

  return (
    <>
      <AdminHeader
        eyebrow="Konten"
        title="Berita"
        description="Kelola berita, pengumuman, dan liputan kegiatan HIMA. Konten yang dihapus masuk ke arsip (soft delete) dan dapat dipulihkan."
        actions={
          <Link href="/admin/berita/baru" className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tulis berita
          </Link>
        }
      />

      {sp.pesan === "disimpan" ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border-2 border-success/25 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Berita berhasil disimpan.
        </div>
      ) : null}

      <Panel>
        <div className="flex flex-wrap gap-2 border-b-2 border-dashed border-line px-4 py-3.5">
          {FILTERS.filter((item) => item.key !== "sampah" || canRestore).map((item) => (
            <Link
              key={item.key}
              href={item.key === "aktif" ? "/admin/berita" : `/admin/berita?filter=${item.key}`}
              aria-current={filter === item.key ? "page" : undefined}
              className={cn(
                "rounded-full border-2 px-3 py-1.5 eyebrow transition-colors",
                filter === item.key
                  ? "rounded-full border-2 border-ink bg-forest text-cream"
                  : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <AdminTable head={["Judul", "Kategori", "Status", "Penulis", "Diperbarui", "Aksi"]}>
          {rows.length === 0 ? (
            <TableEmpty colSpan={6}>
              {filter === "sampah"
                ? "Tidak ada berita di tempat sampah."
                : "Belum ada berita pada filter ini."}
            </TableEmpty>
          ) : (
            rows.map((row) => {
              const editable =
                row.deleted_at === null &&
                canEditOwnedContent(profile.role, row.status, row.author_id === profile.id);
              return (
                <tr key={row.id} className="align-top">
                  <td className="max-w-[320px] px-4 py-3.5">
                    <p className="font-medium leading-snug text-ink">{row.title}</p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">/berita/{row.slug}</p>
                    {row.is_featured ? (
                      <span className="mt-1.5 inline-block rounded-full border-2 border-ink/10 bg-sun px-2 py-0.5 text-ink eyebrow text-forest">
                        Unggulan
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.category?.name ?? "—"}</td>
                  <td className="px-4 py-3.5">
                    <ContentStatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3.5 text-muted">{row.author?.full_name ?? "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted">
                    {formatDateTime(row.updated_at)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {editable ? (
                        <Link
                          href={`/admin/berita/${row.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                      ) : null}

                      {row.status === "published" && row.deleted_at === null ? (
                        <Link
                          href={`/berita/${row.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          Lihat
                        </Link>
                      ) : null}

                      {row.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteNewsAction}
                            hiddenFields={{ id: row.id }}
                            label="Hapus"
                            pendingText="Menghapus…"
                            confirmText={`Hapus berita “${row.title}”? Berita akan dipindahkan ke arsip dan dapat dipulihkan.`}
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreNewsAction}
                              hiddenFields={{ id: row.id }}
                              label="Pulihkan"
                              pendingText="Memulihkan…"
                              confirmText={`Pulihkan berita “${row.title}”?`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteNewsAction}
                              hiddenFields={{ id: row.id }}
                              label="Hapus permanen"
                              pendingText="Menghapus…"
                              confirmText={`Hapus PERMANEN berita “${row.title}”? Tindakan ini tidak dapat dibatalkan.`}
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-danger/30 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-white"
                              icon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </AdminTable>
      </Panel>

      <Panel className="mt-6">
        <details>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4">
            <span className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 text-forest" aria-hidden="true" />
              <span>
                <span className="block font-display text-xl leading-none text-ink">Kategori berita</span>
                <span className="mt-1 block text-sm text-muted">
                  {categories.length} kategori aktif ·{" "}
                  {manageCategories ? "klik untuk mengelola" : "hanya Admin yang dapat mengubah"}
                </span>
              </span>
            </span>
            <span className="eyebrow text-muted">Buka</span>
          </summary>
          <div className="border-t-2 border-dashed border-line p-5">
            <ul className="mb-5 divide-y divide-line border-y-2 border-line">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">{category.name}</p>
                    <p className="font-mono text-[11px] text-muted">/{category.slug}</p>
                  </div>
                  {manageCategories ? (
                    <ConfirmButton
                      action={deleteCategoryAction}
                      hiddenFields={{ id: category.id }}
                      label="Hapus"
                      confirmText={`Hapus kategori “${category.name}”? Berita pada kategori ini tidak ikut terhapus.`}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                      icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    />
                  ) : null}
                </li>
              ))}
              {categories.length === 0 ? (
                <li className="py-4 text-sm text-muted">Belum ada kategori.</li>
              ) : null}
            </ul>

            {manageCategories ? (
              <CategoryForm />
            ) : (
              <p className="text-sm text-muted">
                Hanya Admin dan Super Admin yang dapat menambah atau menghapus kategori.
              </p>
            )}
          </div>
        </details>
      </Panel>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Editor hanya dapat mengubah berita miliknya yang masih Draft atau Menunggu review. Konten yang
        dihapus masuk ke arsip dan dapat dipulihkan oleh Admin. Hapus permanen hanya untuk Super Admin.
      </p>
    </>
  );
}

export const dynamic = "force-dynamic";
