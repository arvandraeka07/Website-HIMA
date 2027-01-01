import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeNextPath } from "@/lib/utils";

/**
 * Menangani tautan email Supabase (undangan pengguna & reset kata sandi):
 * /auth/callback?code=...&next=/admin/reset-password
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = sanitizeNextPath(searchParams.get("next"), "/admin");

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/admin/login?error=config", origin));
  }

  try {
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return NextResponse.redirect(new URL("/admin/login?error=link", origin));
      }
      return NextResponse.redirect(new URL(next, origin));
    }

    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as "invite" | "recovery" | "magiclink" | "email",
      });
      if (error) {
        return NextResponse.redirect(new URL("/admin/login?error=link", origin));
      }
      return NextResponse.redirect(new URL(next, origin));
    }
  } catch {
    return NextResponse.redirect(new URL("/admin/login?error=link", origin));
  }

  return NextResponse.redirect(new URL("/admin/login?error=link", origin));
}
