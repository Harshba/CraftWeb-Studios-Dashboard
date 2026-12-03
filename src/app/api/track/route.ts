import { trackEvent } from "@/lib/data";

export const dynamic = "force-dynamic";

/**
 * Public analytics beacon used by the embeddable /track.js script
 * (or any fetch call) to record pageviews on craftwebstudios.in.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  let data: Record<string, unknown> = {};
  try {
    data = (await req.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }
  const path = String(data.path ?? "/").trim() || "/";
  await trackEvent({
    path: path.slice(0, 300),
    title: data.title != null ? String(data.title).slice(0, 200) : null,
    referrer: data.referrer != null ? String(data.referrer).slice(0, 300) : null,
    type: "pageview",
  });
  return Response.json({ ok: true }, { status: 202, headers: CORS_HEADERS });
}