"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_OPTIONS } from "@/lib/constants";
import { allowedStatuses } from "@/lib/permissions";
import type { ContentStatus, RoleName } from "@/types/content";
import { Field, FormAlert, ImageUploadField, SlugInput, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnOutline, adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveAlbumAction } from "./actions";

export interface AlbumFormValues {
  id?: string;
  title: string;
  slug: string;
  description: string;
  event_id: string;
  cover_url: string;
  publish_status: ContentStatus;
}

interface AlbumFormProps {
  role: RoleName;
  events: Array<{ id: string; title: string }>;
  initial: AlbumFormValues;
}

export function AlbumForm({ role, events, initial }: AlbumFormProps) {
  const [state, action, pending] = useActionState(saveAlbumAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const statuses = allowedStatuses(role);
  const currentStatus = statuses.includes(initial.publish_status)
    ? initial.publish_status
    : statuses[0];

  return (
    <form action={action} className="space-y-6" noValidate>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6 lg:col-span-8">
          <Field label="Judul album" htmlFor="title" required errors={fieldErrors?.title}>
            <input
              id="title"
              name="title"
              defaultValue={initial.title}
              required
              maxLength={160}
              placeholder="Contoh: LDKM & Makrab 2027"
              className={adminInput}
            />
          </Field>

          <Field label="Slug URL" htmlFor="slug" required errors={fieldErrors?.slug}>
            <SlugInput name="slug" titleName="title" defaultValue={initial.slug} id="slug" />
          </Field>

          <Field label="Deskripsi" htmlFor="description" errors={fieldErrors?.description}>
            <textarea
              id="description"
              name="description"
              defaultValue={initial.description}
              rows={4}
              maxLength={4000}
              className={adminInput}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Kaitkan dengan kegiatan" htmlFor="event_id" errors={fieldErrors?.event_id}>
              <select id="event_id" name="event_id" defaultValue={initial.event_id} className={adminInput}>
                <option value="">Tidak dikaitkan</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status publikasi" htmlFor="publish_status" errors={fieldErrors?.publish_status}>
              <select
                id="publish_status"
                name="publish_status"
                defaultValue={currentStatus}
                className={adminInput}
              >
                {statuses
                  .filter((status) => CONTENT_STATUS_OPTIONS.includes(status))
                  .map((status) => (
                    <option key={status} value={status}>
                      {CONTENT_STATUS_LABELS[status]}
                    </option>
                  ))}
              </select>
            </Field>
          </div>

          <ImageUploadField
            name="cover_url"
            defaultValue={initial.cover_url}
            folder="galeri"
            id="album-cover-upload"
            label="Gambar sampul album (opsional)"
            hint="Bila kosong, media gambar pertama pada album akan dipakai sebagai sampul."
            errors={fieldErrors?.cover_url}
          />
        </section>

        <aside className="space-y-3 lg:col-span-4">
          <SubmitButton pending={pending} className={`${adminBtnPrimary} w-full`}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {initial.id ? "Simpan perubahan" : "Simpan album"}
          </SubmitButton>
          <Link href="/admin/galeri" className={`${adminBtnOutline} w-full`}>
            Kembali ke daftar album
          </Link>
          <p className="rounded-2xl border-2 border-ink/10 bg-sun-soft px-3 py-2.5 text-xs leading-relaxed text-muted">
            Album hanya tampil di halaman publik bila berstatus Dipublikasikan dan memiliki minimal
            satu media berstatus Dipublikasikan.
          </p>
        </aside>
      </div>
    </form>
  );
}
