"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Save } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import {
  ACTIVITY_STATUS_LABELS,
  ACTIVITY_STATUS_OPTIONS,
  CONTENT_STATUS_LABELS,
  CONTENT_STATUS_OPTIONS,
} from "@/lib/constants";
import { allowedStatuses } from "@/lib/permissions";
import type { ActivityStatus, ContentStatus, RoleName } from "@/types/content";
import { Field, FormAlert, ImageUploadField, SlugInput, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnOutline, adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveEventAction } from "./actions";

export interface EventFormValues {
  id?: string;
  title: string;
  slug: string;
  description: string;
  cover_url: string;
  location: string;
  start_at: string;
  end_at: string;
  event_status: ActivityStatus;
  publish_status: ContentStatus;
  pic_name: string;
}

export function EventForm({ role, initial }: { role: RoleName; initial: EventFormValues }) {
  const [state, action, pending] = useActionState(saveEventAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const statuses = allowedStatuses(role);
  const currentStatus = statuses.includes(initial.publish_status)
    ? initial.publish_status
    : statuses[0];

  return (
    <form action={action} className="space-y-6" noValidate>
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <FormAlert state={state} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/kegiatan"
          className="text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          ← Kembali ke daftar kegiatan
        </Link>
        <SubmitButton pending={pending} className={adminBtnPrimary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {initial.id ? "Simpan perubahan" : "Simpan kegiatan"}
        </SubmitButton>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
            <Field label="Nama kegiatan" htmlFor="title" required errors={fieldErrors?.title}>
              <input
                id="title"
                name="title"
                defaultValue={initial.title}
                required
                maxLength={200}
                placeholder="Contoh: Open Recruitment HIMA 2027"
                className={adminInput}
              />
            </Field>

            <Field
              label="Slug URL"
              htmlFor="slug"
              required
              hint="Alamat halaman: /kegiatan/slug"
              errors={fieldErrors?.slug}
            >
              <SlugInput name="slug" titleName="title" defaultValue={initial.slug} id="slug" />
            </Field>

            <Field
              label="Deskripsi (Markdown)"
              htmlFor="description"
              hint="Jelaskan tujuan, rangkaian acara, dan informasi penting lainnya."
              errors={fieldErrors?.description}
            >
              <textarea
                id="description"
                name="description"
                defaultValue={initial.description}
                rows={10}
                className={adminInput}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Waktu mulai"
                htmlFor="start_at"
                required
                hint="Waktu Asia/Jakarta (WIB)."
                errors={fieldErrors?.start_at}
              >
                <input
                  id="start_at"
                  name="start_at"
                  type="datetime-local"
                  defaultValue={initial.start_at}
                  required
                  className={adminInput}
                />
              </Field>
              <Field
                label="Waktu selesai (opsional)"
                htmlFor="end_at"
                hint="Kosongkan bila acara satu waktu."
                errors={fieldErrors?.end_at}
              >
                <input
                  id="end_at"
                  name="end_at"
                  type="datetime-local"
                  defaultValue={initial.end_at}
                  className={adminInput}
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Lokasi" htmlFor="location" errors={fieldErrors?.location}>
                <input
                  id="location"
                  name="location"
                  defaultValue={initial.location}
                  maxLength={200}
                  placeholder="Contoh: Kampus ITB AAS Indonesia, Kartasura"
                  className={adminInput}
                />
              </Field>
              <Field
                label="Penanggung jawab (PIC)"
                htmlFor="pic_name"
                errors={fieldErrors?.pic_name}
              >
                <input
                  id="pic_name"
                  name="pic_name"
                  defaultValue={initial.pic_name}
                  maxLength={160}
                  placeholder="Nama penanggung jawab"
                  className={adminInput}
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Status</h2>
            <Field label="Status kegiatan" htmlFor="event_status" errors={fieldErrors?.event_status}>
              <select
                id="event_status"
                name="event_status"
                defaultValue={initial.event_status}
                className={adminInput}
              >
                {ACTIVITY_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {ACTIVITY_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="Status publikasi"
              htmlFor="publish_status"
              errors={fieldErrors?.publish_status}
            >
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
            {statuses.length < 4 ? (
              <p className="rounded-2xl border-2 border-ink/10 bg-sun-soft px-3 py-2.5 text-xs leading-relaxed text-muted">
                Sebagai Editor, simpan kegiatan sebagai Draft atau Menunggu review untuk ditinjau Admin.
              </p>
            ) : null}
          </section>

          <section className="space-y-4 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Gambar sampul</h2>
            <ImageUploadField
              name="cover_url"
              defaultValue={initial.cover_url}
              folder="kegiatan"
              id="cover-upload"
              label="Sampul (opsional)"
              errors={fieldErrors?.cover_url}
            />
          </section>

          <SubmitButton pending={pending} className={`${adminBtnPrimary} w-full`}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {initial.id ? "Simpan perubahan" : "Simpan kegiatan"}
          </SubmitButton>
          <Link href="/admin/kegiatan" className={`${adminBtnOutline} w-full`}>
            Batal
          </Link>
        </aside>
      </div>
    </form>
  );
}
