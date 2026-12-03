import { createLead } from "@/lib/data";

export const dynamic = "force-dynamic";

/**
 * Public lead-capture endpoint for the craftwebstudios.in website.
 *
 * Point the site's contact/inquiry form at:  POST /api/contact
 * Accepts JSON or classic form-encoded bodies, e.g.
 *   name, email, phone, service, budget, message, source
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
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      data = (await req.json()) as Record<string, unknown>;
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const formData = await req.formData();
      data = Object.fromEntries(formData.entries());
    }
  } catch {
    data = {};
  }

  const name = String(data.name ?? data.Name ?? "").trim();
  const email = String(data.email ?? data.Email ?? "").trim();

  if (!name || !email || !email.includes("@")) {
    return Response.json(
      { ok: false, error: "A valid name and email are required" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    const lead = await createLead({
      name,
      email,
      phone: data.phone ?? data.Phone,
      service: data.service ?? data.subject ?? data.Subject,
      budget: data.budget ?? data.Budget,
      message: data.message ?? data.Message ?? data.details ?? "",
      source: data.source ?? "website",
    });
    return Response.json({ ok: true, id: lead.id }, { status: 201, headers: CORS_HEADERS });
  } catch (err) {
    return Response.json(
      { ok: false, error: (err as Error).message },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}