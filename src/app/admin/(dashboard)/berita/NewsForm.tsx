"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_OPTIONS } from "@/lib/constants";
import { allowedStatuses } from "@/lib/permissions";
import type { ContentStatus, RoleName } from "@/types/content";
import { Field, FormAlert, ImageUploadField, SlugInput, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminBtnOutline, adminInput } from "@/components/admin/ui";
import { saveNewsAction } from "./actions";

export interface NewsFormValues {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  category_id: string;
  status: ContentStatus;
  is_featured: boolean;
  published_at: string;
}

interface NewsFormProps {
  role: RoleName;
  categories: Array<{ id: string; name: string }>;
  initial: NewsFormValues;
}

export function NewsForm({ role, categories, initial }: NewsFormProps) {
  const [state, action, pending] = useActionState(saveNewsAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const statuses = allowedStatuses(role);
  const currentStatus = statuses.includes(initial.status) ? initial.status : statuses[0];

  return (
    <form action={action} className="space-y-6" noValidate>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <FormAlert state={state} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/berita"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke daftar berita
        </Link>
        <SubmitButton pending={pending} className={adminBtnPrimary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {initial.id ? "Simpan perubahan" : "Simpan berita"}
        </SubmitButton>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
            <Field label="Judul berita" htmlFor="title" required errors={fieldErrors?.title}>
              <input
                id="title"
                name="title"
                defaultValue={initial.title}
                required
                maxLength={200}
                placeholder="Contoh: HIMA Gelar Rapat Anggota Tahunan 2027"
                className={adminInput}
              />
            </Field>

            <Field
              label="Slug URL"
              htmlFor="slug"
              required
              hint="Alamat berita: /berita/slug. Otomatis dibuat dari judul saat kolom diklik."
              errors={fieldErrors?.slug}
            >
              <SlugInput name="slug" titleName="title" defaultValue={initial.slug} id="slug" />
            </Field>

            <Field
              label="Ringkasan (excerpt)"
              htmlFor="excerpt"
              hint="Tampil di kartu berita dan deskripsi mesin pencari. Maksimal 400 karakter."
              errors={fieldErrors?.excerpt}
            >
              <textarea
                id="excerpt"
                name="excerpt"
                defaultValue={initial.excerpt}
                rows={3}
                maxLength={400}
                className={adminInput}
              />
            </Field>

            <Field
              label="Isi berita (Markdown)"
              htmlFor="content"
              required
              hint="Gunakan Markdown: ## untuk subjudul, **tebal**, - untuk daftar, > untuk kutipan, [teks](https://…) untuk tautan."
              errors={fieldErrors?.content}
            >
              <textarea
                id="content"
                name="content"
                defaultValue={initial.content}
                rows={20}
                required
                className={`${adminInput} font-mono text-[13px] leading-relaxed`}
              />
            </Field>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Publikasi</h2>

            <Field label="Status" htmlFor="status" errors={fieldErrors?.status}>
              <select id="status" name="status" defaultValue={currentStatus} className={adminInput}>
                {statuses
                  .filter((status) => CONTENT_STATUS_OPTIONS.includes(status))
                  .map((status) => (
                    <option key={status} value={status}>
                      {CONTENT_STATUS_LABELS[status]}
                    </option>
                  ))}
              </select>
            </Field>

            {statuses.length < 4 ? (
              <p className="rounded-2xl border-2 border-ink/10 bg-sun-soft px-3 py-2.5 text-xs leading-relaxed text-muted">
                Sebagai Editor, Anda menyimpan berita sebagai Draft atau Menunggu review. Admin akan
                meninjau dan mempublikasikannya.
              </p>
            ) : null}

            <Field
              label="Tanggal publikasi"
              htmlFor="published_at"
              hint="Kosongkan untuk mengisi otomatis saat dipublikasikan. Waktu Asia/Jakarta."
              errors={fieldErrors?.published_at}
            >
              <input
                id="published_at"
                name="published_at"
                type="datetime-local"
                defaultValue={initial.published_at}
                className={adminInput}
              />
            </Field>

            <Field label="Kategori" htmlFor="category_id" errors={fieldErrors?.category_id}>
              <select
                id="category_id"
                name="category_id"
                defaultValue={initial.category_id}
                className={adminInput}
              >
                <option value="">Tanpa kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <label className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-mist/50 px-3.5 py-3 text-sm text-ink">
              <input
                type="checkbox"
                name="is_featured"
                defaultChecked={initial.is_featured}
                className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
              />
              <span>
                Berita unggulan
                <span className="mt-0.5 block text-xs text-muted">
                  Ditandai sebagai berita pilihan di halaman utama.
                </span>
              </span>
            </label>
          </section>

          <section className="space-y-4 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Gambar sampul</h2>
            <ImageUploadField
              name="cover_url"
              defaultValue={initial.cover_url}
              folder="berita"
              id="cover-upload"
              label="Sampul (opsional)"
              hint="Rasio disarankan 16:10. Gambar dikompresi otomatis sebelum diunggah."
              errors={fieldErrors?.cover_url}
            />
          </section>

          <div className="flex gap-2">
            <SubmitButton pending={pending} className={`${adminBtnPrimary} w-full`}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {initial.id ? "Simpan perubahan" : "Simpan berita"}
            </SubmitButton>
          </div>
          <Link href="/admin/berita" className={`${adminBtnOutline} w-full`}>
            Batal
          </Link>
        </aside>
      </div>
    </form>
  );
}
