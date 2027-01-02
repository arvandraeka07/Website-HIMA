"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { Field, FormAlert, ImageUploadField, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveMemberAction, savePeriodAction, savePositionAction } from "./actions";

export interface PeriodValues {
  id?: string;
  label: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export function PeriodForm({ initial }: { initial?: PeriodValues }) {
  const [state, action, pending] = useActionState(savePeriodAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const suffix = initial?.id ?? "new";

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-[1fr_160px_160px]">
        <Field label="Label periode" htmlFor={`period-label-${suffix}`} required errors={fieldErrors?.label}>
          <input
            id={`period-label-${suffix}`}
            name="label"
            defaultValue={initial?.label ?? ""}
            required
            maxLength={60}
            placeholder="2026/2027"
            className={adminInput}
          />
        </Field>
        <Field label="Tanggal mulai" htmlFor={`period-start-${suffix}`} errors={fieldErrors?.start_date}>
          <input
            id={`period-start-${suffix}`}
            name="start_date"
            type="date"
            defaultValue={initial?.start_date ?? ""}
            className={adminInput}
          />
        </Field>
        <Field label="Tanggal selesai" htmlFor={`period-end-${suffix}`} errors={fieldErrors?.end_date}>
          <input
            id={`period-end-${suffix}`}
            name="end_date"
            type="date"
            defaultValue={initial?.end_date ?? ""}
            className={adminInput}
          />
        </Field>
      </div>

      <label className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-mist/50 px-3.5 py-3 text-sm text-ink">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={initial?.is_active ?? false}
          className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
        />
        <span>
          Jadikan periode aktif
          <span className="mt-0.5 block text-xs text-muted">
            Hanya satu periode yang dapat aktif. Periode ini akan tampil di halaman Struktur publik.
          </span>
        </span>
      </label>

      <SubmitButton pending={pending} className={adminBtnPrimary} pendingText="Menyimpan…">
        <Save className="h-4 w-4" aria-hidden="true" />
        {initial?.id ? "Simpan perubahan periode" : "Tambah periode"}
      </SubmitButton>
    </form>
  );
}

export interface PositionValues {
  id?: string;
  title: string;
  group_name: string;
  sort_order: number;
}

export function PositionForm({
  periodId,
  groups,
  initial,
}: {
  periodId: string;
  groups: string[];
  initial?: PositionValues;
}) {
  const [state, action, pending] = useActionState(savePositionAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const suffix = initial?.id ?? "new";

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      <input type="hidden" name="period_id" value={periodId} />
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama jabatan" htmlFor={`position-title-${suffix}`} required errors={fieldErrors?.title}>
          <input
            id={`position-title-${suffix}`}
            name="title"
            defaultValue={initial?.title ?? ""}
            required
            maxLength={160}
            placeholder="Contoh: Ketua Divisi Media & Informasi"
            className={adminInput}
          />
        </Field>
        <Field label="Kelompok" htmlFor={`position-group-${suffix}`} required errors={fieldErrors?.group_name}>
          <select
            id={`position-group-${suffix}`}
            name="group_name"
            defaultValue={initial?.group_name ?? groups[0] ?? "Divisi"}
            className={adminInput}
          >
            {groups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        label="Urutan tampil"
        htmlFor={`position-sort-${suffix}`}
        hint="Angka kecil tampil lebih dahulu."
        errors={fieldErrors?.sort_order}
      >
        <input
          id={`position-sort-${suffix}`}
          name="sort_order"
          type="number"
          defaultValue={initial?.sort_order ?? 0}
          className={`${adminInput} sm:max-w-[160px]`}
        />
      </Field>

      <SubmitButton pending={pending} className={adminBtnPrimary}>
        <Save className="h-4 w-4" aria-hidden="true" />
        {initial?.id ? "Simpan jabatan" : "Tambah jabatan"}
      </SubmitButton>
    </form>
  );
}

export interface MemberValues {
  id?: string;
  position_id: string;
  full_name: string;
  nim: string;
  photo_url: string;
  responsibility: string;
  sort_order: number;
}

export function MemberForm({
  periodId,
  positions,
  initial,
}: {
  periodId: string;
  positions: Array<{ id: string; title: string }>;
  initial?: MemberValues;
}) {
  const [state, action, pending] = useActionState(saveMemberAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const [resetTick, setResetTick] = useState(0);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const suffix = initial?.id ?? "new";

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
      className="space-y-4"
      noValidate
    >
      <input type="hidden" name="period_id" value={periodId} />
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <FormAlert state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama lengkap" htmlFor={`member-name-${suffix}`} required errors={fieldErrors?.full_name}>
          <input
            id={`member-name-${suffix}`}
            name="full_name"
            defaultValue={initial?.full_name ?? ""}
            required
            maxLength={160}
            placeholder="Nama sesuai data resmi"
            className={adminInput}
          />
        </Field>
        <Field label="NIM (opsional)" htmlFor={`member-nim-${suffix}`} errors={fieldErrors?.nim}>
          <input
            id={`member-nim-${suffix}`}
            name="nim"
            defaultValue={initial?.nim ?? ""}
            maxLength={40}
            className={adminInput}
          />
        </Field>
        <Field label="Jabatan" htmlFor={`member-position-${suffix}`} required errors={fieldErrors?.position_id}>
          <select
            id={`member-position-${suffix}`}
            name="position_id"
            defaultValue={initial?.position_id ?? positions[0]?.id ?? ""}
            className={adminInput}
            required
          >
            {positions.map((position) => (
              <option key={position.id} value={position.id}>
                {position.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Urutan tampil" htmlFor={`member-sort-${suffix}`} errors={fieldErrors?.sort_order}>
          <input
            id={`member-sort-${suffix}`}
            name="sort_order"
            type="number"
            defaultValue={initial?.sort_order ?? 0}
            className={adminInput}
          />
        </Field>
      </div>

      <Field
        label="Tanggung jawab / amanah (opsional)"
        htmlFor={`member-responsibility-${suffix}`}
        hint="Ringkasan tugas utama pada jabatan ini."
        errors={fieldErrors?.responsibility}
      >
        <textarea
          id={`member-responsibility-${suffix}`}
          name="responsibility"
          defaultValue={initial?.responsibility ?? ""}
          rows={2}
          maxLength={500}
          className={adminInput}
        />
      </Field>

      <ImageUploadField
        key={`member-photo-field-${suffix}-${resetTick}`}
        name="photo_url"
        defaultValue={initial?.photo_url ?? ""}
        folder="struktur"
        id={`member-photo-${suffix}`}
        label="Foto formal (opsional)"
        hint="Foto potret dengan latar polos. Gambar dikompresi otomatis."
        errors={fieldErrors?.photo_url}
      />

      <SubmitButton pending={pending} className={adminBtnPrimary}>
        <Save className="h-4 w-4" aria-hidden="true" />
        {initial?.id ? "Simpan data anggota" : "Tambah anggota"}
      </SubmitButton>
    </form>
  );
}
