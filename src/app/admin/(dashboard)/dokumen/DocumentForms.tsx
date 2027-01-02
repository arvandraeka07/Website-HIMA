"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileUp, Save, UploadCloud, X } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import {
  CONTENT_STATUS_LABELS,
  CONTENT_STATUS_OPTIONS,
  VISIBILITY_LABELS,
} from "@/lib/constants";
import { allowedStatuses, can } from "@/lib/permissions";
import { MAX_DOCUMENT_SIZE_MB } from "@/lib/storage";
import { formatFileSize } from "@/lib/utils";
import type { ContentStatus, DocumentVisibility, RoleName } from "@/types/content";
import { Field, FormAlert, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnOutline, adminBtnPrimary, adminInput, adminLabel } from "@/components/admin/ui";
import { uploadDocumentAction, updateDocumentAction } from "./actions";

function FileInput({
  id,
  name,
  currentName,
  errors,
  required = false,
}: {
  id: string;
  name: string;
  currentName?: string;
  errors?: string[];
  required?: boolean;
}) {
  const [picked, setPicked] = useState<File | null>(null);
  return (
    <div>
      <span className={adminLabel}>
        Berkas dokumen{required ? <span className="ml-1 text-danger">*</span> : null}
      </span>
      {picked ? (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border-2 border-ink/10 bg-mist px-3.5 py-2.5 text-sm">
          <span className="min-w-0 truncate text-ink">{picked.name}</span>
          <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
            {formatFileSize(picked.size)}
            <button
              type="button"
              onClick={() => setPicked(null)}
              aria-label="Batalkan pilihan berkas"
              className="text-muted hover:text-danger"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </span>
        </div>
      ) : currentName ? (
        <p className="mb-3 truncate rounded-2xl border-2 border-ink/10 bg-mist px-3.5 py-2.5 text-sm text-muted">
          Saat ini: <span className="font-mono text-xs">{currentName}</span>
        </p>
      ) : null}
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-forest/25 bg-forest-soft/50 px-4 py-3 text-sm text-muted transition-colors hover:border-forest hover:bg-forest-soft"
      >
        <UploadCloud className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
        <span>
          {picked ? "Ganti berkas" : currentName ? "Unggah berkas pengganti (opsional)" : "Pilih berkas dokumen"}
          <span className="mt-0.5 block text-xs text-muted/80">
            PDF, DOC/DOCX, XLS/XLSX · maks {MAX_DOCUMENT_SIZE_MB} MB
          </span>
        </span>
        <input
          id={id}
          name={name}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="sr-only"
          onChange={(event) => setPicked(event.target.files?.[0] ?? null)}
        />
      </label>
      {errors?.length ? <p className="mt-2 text-xs text-danger">{errors[0]}</p> : null}
    </div>
  );
}

export function DocumentUploadForm({ role }: { role: RoleName }) {
  const [state, action, pending] = useActionState(uploadDocumentAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const [resetTick, setResetTick] = useState(0);
  const router = useRouter();
  const statuses = allowedStatuses(role);
  const canPrivate = can.manageAllContent(role);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  return (
    <form
      ref={formRef}
      action={action}
      onReset={() => setResetTick((value) => value + 1)}
      className="space-y-5 p-5"
      noValidate
    >
      <FormAlert state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Judul dokumen" htmlFor="doc-title" required errors={fieldErrors?.title}>
          <input
            id="doc-title"
            name="title"
            required
            maxLength={200}
            placeholder="Contoh: Panduan Rapat Anggota Tahunan 2027"
            className={adminInput}
          />
        </Field>
        <Field label="Kategori (opsional)" htmlFor="doc-category" errors={fieldErrors?.category}>
          <input
            id="doc-category"
            name="category"
            maxLength={80}
            list="document-categories"
            placeholder="Contoh: Pedoman"
            className={adminInput}
          />
          <datalist id="document-categories">
            <option value="Pedoman" />
            <option value="Laporan" />
            <option value="Formulir" />
            <option value="Arsip" />
          </datalist>
        </Field>
      </div>

      <Field label="Deskripsi (opsional)" htmlFor="doc-description" errors={fieldErrors?.description}>
        <textarea
          id="doc-description"
          name="description"
          rows={3}
          maxLength={2000}
          placeholder="Ringkasan isi dokumen"
          className={adminInput}
        />
      </Field>

      <div key={`doc-file-${resetTick}`}>
        <FileInput id="doc-file" name="file" required errors={fieldErrors?.file} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Visibilitas" htmlFor="doc-visibility" errors={fieldErrors?.visibility}>
          <select id="doc-visibility" name="visibility" defaultValue={canPrivate ? "private" : "public"} className={adminInput}>
            <option value="public">{VISIBILITY_LABELS.public}</option>
            {canPrivate ? <option value="private">{VISIBILITY_LABELS.private}</option> : null}
          </select>
        </Field>
        <Field label="Status publikasi" htmlFor="doc-status" errors={fieldErrors?.publish_status}>
          <select id="doc-status" name="publish_status" defaultValue={statuses[0]} className={adminInput}>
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

      <SubmitButton pending={pending} className={adminBtnPrimary}>
        <FileUp className="h-4 w-4" aria-hidden="true" />
        Unggah dokumen
      </SubmitButton>
    </form>
  );
}

export interface DocumentFormValues {
  id: string;
  title: string;
  description: string;
  category: string;
  visibility: DocumentVisibility;
  publish_status: ContentStatus;
}

export function DocumentEditForm({
  role,
  initial,
}: {
  role: RoleName;
  initial: DocumentFormValues;
}) {
  const [state, action, pending] = useActionState(updateDocumentAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const statuses = allowedStatuses(role);
  const canPrivate = can.manageAllContent(role);
  const currentStatus = statuses.includes(initial.publish_status)
    ? initial.publish_status
    : statuses[0];

  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="id" value={initial.id} />
      <FormAlert state={state} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6 lg:col-span-8">
          <Field label="Judul dokumen" htmlFor="doc-title" required errors={fieldErrors?.title}>
            <input
              id="doc-title"
              name="title"
              defaultValue={initial.title}
              required
              maxLength={200}
              className={adminInput}
            />
          </Field>

          <Field label="Kategori (opsional)" htmlFor="doc-category" errors={fieldErrors?.category}>
            <input
              id="doc-category"
              name="category"
              defaultValue={initial.category}
              maxLength={80}
              className={adminInput}
            />
          </Field>

          <Field label="Deskripsi" htmlFor="doc-description" errors={fieldErrors?.description}>
            <textarea
              id="doc-description"
              name="description"
              defaultValue={initial.description}
              rows={4}
              maxLength={2000}
              className={adminInput}
            />
          </Field>

          <FileInput id="doc-file" name="file" errors={fieldErrors?.file} />
        </section>

        <aside className="space-y-5 lg:col-span-4">
          <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5">
            <h2 className="font-display text-xl leading-none text-ink">Publikasi</h2>
            <Field label="Status publikasi" htmlFor="doc-status" errors={fieldErrors?.publish_status}>
              <select
                id="doc-status"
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
            <Field
              label="Visibilitas"
              htmlFor="doc-visibility"
              hint={
                initial.visibility === "private"
                  ? "Dokumen privat diakses lewat tautan bertanda tangan oleh Admin."
                  : "Dokumen publik disimpan di arsip internal dan hanya bisa dibuka lewat tautan langsung, tidak tampil di halaman publik."
              }
              errors={fieldErrors?.visibility}
            >
              <select
                id="doc-visibility"
                name="visibility"
                defaultValue={initial.visibility}
                className={adminInput}
              >
                <option value="public">{VISIBILITY_LABELS.public}</option>
                {canPrivate ? <option value="private">{VISIBILITY_LABELS.private}</option> : null}
              </select>
            </Field>
          </section>

          <SubmitButton pending={pending} className={`${adminBtnPrimary} w-full`}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Simpan perubahan
          </SubmitButton>
          <Link href="/admin/dokumen" className={`${adminBtnOutline} w-full`}>
            Batal
          </Link>
        </aside>
      </div>
    </form>
  );
}


