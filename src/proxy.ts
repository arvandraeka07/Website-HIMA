import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";

/**
 * Next.js 16: konvensi `middleware` diganti `proxy`. Menjalankan penyegaran
 * sesi Supabase untuk seluruh rute /admin dan menjaga akses awal.
 * Pemeriksaan peran tetap dilakukan di server (layout, halaman, Server Actions, RLS).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { url, anonKey, configured } = getSupabaseConfig();

  const isLoginRoute = pathname === "/admin/login";
  const isPublicAuthRoute =
    isLoginRoute ||
    pathname === "/admin/lupa-password" ||
    pathname === "/admin/reset-password";

  if (!configured) {
    // Tanpa Supabase, halaman login menampilkan panduan konfigurasi.
    if (!isPublicAuthRoute) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        Object.entries(headers ?? {}).forEach(([key, value]) => {
          response.headers.set(key, value);
        });
      },
    },
  });

  let hasUser = false;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    hasUser = Boolean(user);
  } catch {
    hasUser = false;
  }

  if (!hasUser && !isPublicAuthRoute) {
    const redirectUrl = new URL("/admin/login", request.url);
    redirectUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(redirectUrl);
  }

  if (hasUser && isLoginRoute) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Rute terautentikasi tidak boleh di-cache CDN/reverse proxy.
  if (hasUser || isPublicAuthRoute) {
    response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate, max-age=0");
    response.headers.set("Expires", "0");
    response.headers.set("Pragma", "no-cache");
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
