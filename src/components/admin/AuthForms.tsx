"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { IDLE_FORM_STATE, type FormState } from "@/lib/form";
import {
  signInAction,
  forgotPasswordAction,
  resetPasswordAction,
} from "@/app/admin/auth-actions";

const inputClass =
  "w-full rounded-xl border-2 border-ink/15 bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-forest focus:outline-none";
const labelClass = "mb-2 block text-xs font-bold text-forest";
const submitClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-forest px-5 py-3.5 text-sm font-bold text-cream shadow-[3px_4px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-60";

function Alert({ state }: { state: FormState }) {
  if (state.status === "idle") return null;
  const success = state.status === "success";
  return (
    <div
      role={success ? "status" : "alert"}
      className={[
        "flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-sm leading-relaxed",
        success
          ? "border-success/30 bg-success-soft text-success"
          : "border-danger/25 bg-danger-soft text-danger",
      ].join(" ")}
    >
      {success ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{state.message}</span>
    </div>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-xs font-semibold text-danger">{errors[0]}</p>;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signInAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={action} className="space-y-5" noValidate>
      <Alert state={state} />
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@hima-itbaas.or.id"
          className={inputClass}
        />
        <FieldError errors={fieldErrors?.email} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className={labelClass}>
            Kata sandi
          </label>
          <Link
            href="/admin/lupa-password"
            className="mb-2 text-xs font-semibold text-forest underline decoration-sun decoration-2 underline-offset-2"
          >
            Lupa kata sandi?
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className={inputClass}
        />
        <FieldError errors={fieldErrors?.password} />
      </div>
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? "Memeriksa…" : "Masuk ke dashboard"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={action} className="space-y-5" noValidate>
      <Alert state={state} />
      <div>
        <label htmlFor="email" className={labelClass}>
          Email terdaftar
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@hima-itbaas.or.id"
          className={inputClass}
        />
        <FieldError errors={fieldErrors?.email} />
      </div>
      <button type="submit" disabled={pending} className={submitClass}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? "Mengirim…" : "Kirim tautan atur ulang"}
      </button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, IDLE_FORM_STATE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={action} className="space-y-5" noValidate>
      <Alert state={state} />
      {state.status === "success" ? (
        <Link
          href="/admin/login"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-forest px-5 py-3.5 text-sm font-bold text-cream shadow-[3px_4px_0_0_var(--color-ink)] transition-colors hover:bg-forest-deep"
        >
          Lanjut ke halaman masuk
        </Link>
      ) : (
        <>
          <div>
            <label htmlFor="password" className={labelClass}>
              Kata sandi baru
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              placeholder="Minimal 8 karakter"
              className={inputClass}
            />
            <FieldError errors={fieldErrors?.password} />
          </div>
          <div>
            <label htmlFor="confirm" className={labelClass}>
              Ulangi kata sandi baru
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              placeholder="Ulangi kata sandi"
              className={inputClass}
            />
            <FieldError errors={fieldErrors?.confirm} />
          </div>
          <button type="submit" disabled={pending} className={submitClass}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {pending ? "Menyimpan…" : "Simpan kata sandi baru"}
          </button>
        </>
      )}
    </form>
  );
}
