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
import { Field, FormAlert, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnOutline, adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveProgramAction } from "./actions";

export interface ProgramFormValues {
  id?: string;
  title: string;
  description: string;
  schedule_label: string;
  start_date: string;
  end_date: string;
  period_id: string;
  program_status: ActivityStatus;
  publish_status: ContentStatus;
  is_featured: boolean;
  sort_order: number;
}

interface ProgramFormProps {
  role: RoleName;
  periods: Array<{ id: string; label: string }>;
  initial: ProgramFormValues;
}

export function ProgramForm({ role, periods, initial }: ProgramFormProps) {
  const [state, action, pending] = useActionState(saveProgramAction, IDLE_FORM_STATE);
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
          href="/admin/program-kerja"
          className="text-sm font-semibold text-muted transition-colors hover:text-ink"
        >
          ← Kembali ke daftar program kerja
        </Link>
        <SubmitButton pending={pending} className={adminBtnPrimary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {initial.id ? "Simpan perubahan" : "Simpan program"}
        </SubmitButton>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
            <Field label="Nama program kerja" htmlFor="title" required errors={fieldErrors?.title}>
              <input
                id="title"
                name="title"
                defaultValue={initial.title}
                required
                maxLength={200}
                placeholder="Contoh: LDKM & Makrab"
                className={adminInput}
              />
            </Field>

            <Field
              label="Deskripsi"
              htmlFor="description"
              hint="Tujuan, sasaran, dan bentuk kegiatan. Markdown didukung."
              errors={fieldErrors?.description}
            >
              <textarea
                id="description"
                name="description"
                defaultValue={initial.description}
                rows={8}
                className={adminInput}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Tanggal mulai (opsional)"
                htmlFor="start_date"
                errors={fieldErrors?.start_date}
              >
                <input
                  id="start_date"
                  name="start_date"
                  type="date"
                  defaultValue={initial.start_date}
                  className={adminInput}
                />
              </Field>
              <Field label="Tanggal selesai (opsional)" htmlFor="end_date" errors={fieldErrors?.end_date}>
                <input
                  id="end_date"
                  name="end_date"
                  type="date"
                  defaultValue={initial.end_date}
                  className={adminInput}
                />
              </Field>
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Detail</h2>

            <Field
              label="Label jadwal"
              htmlFor="schedule_label"
              hint="Teks jadwal yang tampil di kartu, mis. “Agustus 2027”."
              errors={fieldErrors?.schedule_label}
            >
              <input
                id="schedule_label"
                name="schedule_label"
                defaultValue={initial.schedule_label}
                maxLength={120}
                className={adminInput}
              />
            </Field>

            <Field label="Periode kepengurusan" htmlFor="period_id" errors={fieldErrors?.period_id}>
              <select id="period_id" name="period_id" defaultValue={initial.period_id} className={adminInput}>
                <option value="">Tanpa periode</option>
                {periods.map((period) => (
                  <option key={period.id} value={period.id}>
                    {period.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Status program" htmlFor="program_status" errors={fieldErrors?.program_status}>
              <select
                id="program_status"
                name="program_status"
                defaultValue={initial.program_status}
                className={adminInput}
              >
                {ACTIVITY_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {ACTIVITY_STATUS_LABELS[status]}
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

            <Field label="Urutan tampil" htmlFor="sort_order" errors={fieldErrors?.sort_order}>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                defaultValue={initial.sort_order}
                className={adminInput}
              />
            </Field>

            <label className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-mist/50 px-3.5 py-3 text-sm text-ink">
              <input
                type="checkbox"
                name="is_featured"
                defaultChecked={initial.is_featured}
                className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
              />
              <span>
                Program unggulan
                <span className="mt-0.5 block text-xs text-muted">Ditampilkan pada sorotan beranda.</span>
              </span>
            </label>
          </section>

          <SubmitButton pending={pending} className={`${adminBtnPrimary} w-full`}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {initial.id ? "Simpan perubahan" : "Simpan program"}
          </SubmitButton>
          <Link href="/admin/program-kerja" className={`${adminBtnOutline} w-full`}>
            Batal
          </Link>
        </aside>
      </div>
    </form>
  );
}
