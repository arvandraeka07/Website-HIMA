"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/supabase/config";
import { firstIssue, formString, type FormState } from "@/lib/form";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from "@/lib/validators";
import { sanitizeNextPath } from "@/lib/utils";

export async function signInAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const next = sanitizeNextPath(formString(formData, "next"), "/admin");
  const parsed = loginSchema.safeParse({
    email: formString(formData, "email"),
    password: formData.get("password") ?? "",
  });

  if (!parsed.success) {
    return { status: "error", ...firstIssue(parsed.error.issues) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      status: "error",
      message:
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: String(parsed.data.password),
  });

  if (error) {
    const message =
      error.message.toLowerCase().includes("invalid login")
        ? "Email atau kata sandi salah."
        : error.message.toLowerCase().includes("email not confirmed")
          ? "Email belum dikonfirmasi. Hubungi Super Admin."
          : "Gagal masuk. Coba lagi beberapa saat.";
    return { status: "error", message };
  }

  redirect(next);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formString(formData, "email") });
  if (!parsed.success) {
    return { status: "error", ...firstIssue(parsed.error.issues) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: "Supabase belum dikonfigurasi." };
  }

  const headerList = await headers();
  const origin = headerList.get("origin") ?? getSiteUrl();
  const redirectTo = `${origin.replace(/\/+$/, "")}/auth/callback?next=/admin/reset-password`;

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo,
  });
  if (error) {
    console.error("[forgot-password]", error.message);
  }

  // Selalu tampilkan pesan yang sama agar tidak membocorkan keberadaan akun.
  return {
    status: "success",
    message:
      "Jika email tersebut terdaftar sebagai staf, tautan atur ulang kata sandi telah dikirim. Periksa kotak masuk Anda.",
  };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", ...firstIssue(parsed.error.issues) };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: "Supabase belum dikonfigurasi." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      status: "error",
      message: "Tautan atur ulang tidak valid atau sudah kedaluwarsa. Minta tautan baru.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { status: "error", message: `Gagal memperbarui kata sandi: ${error.message}` };
  }

  return {
    status: "success",
    message: "Kata sandi berhasil diperbarui. Anda dapat masuk dengan kata sandi baru.",
  };
}
