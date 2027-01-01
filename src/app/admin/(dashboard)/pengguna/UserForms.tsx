"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Save, UserPlus } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { ROLE_LABELS } from "@/lib/constants";
import type { RoleName } from "@/types/content";
import { Field, FormAlert, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { inviteUserAction, updateUserAction } from "./actions";

const ROLES: RoleName[] = ["editor", "admin", "super_admin"];

export function InviteUserForm() {
  const [state, action, pending] = useActionState(inviteUserAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      <FormAlert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="invite-email" required errors={fieldErrors?.email}>
          <input
            id="invite-email"
            name="email"
            type="email"
            required
            maxLength={320}
            placeholder="nama@contoh.org"
            className={adminInput}
          />
        </Field>
        <Field label="Nama lengkap" htmlFor="invite-name" required errors={fieldErrors?.full_name}>
          <input
            id="invite-name"
            name="full_name"
            required
            maxLength={160}
            placeholder="Nama pengurus"
            className={adminInput}
          />
        </Field>
      </div>
      <Field
        label="Peran"
        htmlFor="invite-role"
        required
        hint="Editor hanya dapat membuat draf dan mengajukan review. Admin dapat mempublikasikan dan mengelola struktur. Super Admin dapat mengelola pengguna dan pengaturan."
        errors={fieldErrors?.role}
      >
        <select id="invite-role" name="role" defaultValue="editor" required className={`${adminInput} sm:max-w-xs`}>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </Field>
      <SubmitButton pending={pending} className={adminBtnPrimary} pendingText="Mengirim undangan…">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        Kirim undangan
      </SubmitButton>
      <p className="text-xs leading-relaxed text-muted">
        Pengguna akan menerima email berisi tautan untuk mengatur kata sandi. Setelah
        mendaftar, mereka dapat masuk melalui halaman login dashboard.
      </p>
    </form>
  );
}

export function UserEditForm({
  profileId,
  fullName,
  role,
  isActive,
  isSelf,
}: {
  profileId: string;
  fullName: string;
  role: RoleName;
  isActive: boolean;
  isSelf: boolean;
}) {
  const [state, action, pending] = useActionState(updateUserAction, IDLE_FORM_STATE);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="profile_id" value={profileId} />
      <FormAlert state={state} />
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor={`role-${profileId}`}
            className="mb-1.5 block eyebrow text-muted"
          >
            Peran {fullName}
          </label>
          <select
            id={`role-${profileId}`}
            name="role"
            defaultValue={role}
            disabled={isSelf}
            className={`${adminInput} w-auto min-w-[150px]`}
          >
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABELS[item]}
              </option>
            ))}
          </select>
          {isSelf ? <input type="hidden" name="role" value="super_admin" /> : null}
        </div>
        <SubmitButton pending={pending} className={adminBtnPrimary} pendingText="Menyimpan…">
          <Save className="h-4 w-4" aria-hidden="true" />
          Simpan
        </SubmitButton>
      </div>
      <label className="flex items-start gap-2.5 text-sm text-ink">
        {isSelf ? (
          <input type="hidden" name="is_active" value="true" />
        ) : null}
        <input
          type="checkbox"
          name={isSelf ? undefined : "is_active"}
          value="true"
          defaultChecked={isActive}
          disabled={isSelf}
          className="mt-0.5 h-4 w-4 accent-[#c8a45d]"
        />
        <span>
          Akun aktif (dapat masuk dashboard)
          {isSelf ? (
            <span className="mt-0.5 block text-xs text-muted">
              Anda tidak dapat menonaktifkan akun sendiri.
            </span>
          ) : null}
        </span>
      </label>
      <p className="text-xs leading-relaxed text-muted">
        Kosongkan centang “Akun aktif” untuk menonaktifkan akses tanpa menghapus data.
      </p>
    </form>
  );
}
