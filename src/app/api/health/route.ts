import { NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

/**
 * Health-check ringan untuk keep-alive Supabase (cron mingguan) dan pemantauan uptime.
 * Tidak membocorkan kredensial atau detail error internal.
 */
export async function GET() {
  const startedAt = Date.now();
  const { url, configured } = getSupabaseConfig();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  let database: "ok" | "unconfigured" | "unreachable" = "unconfigured";

  if (configured && serviceKey.length >= 20) {
    try {
      const response = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/website_settings?select=key&limit=1`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      database = response.ok ? "ok" : "unreachable";
    } catch {
      database = "unreachable";
    }
  }

  const healthy = database !== "unreachable";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "hima-itbaas-portal",
      database,
      timestamp: new Date().toISOString(),
      latency_ms: Date.now() - startedAt,
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
