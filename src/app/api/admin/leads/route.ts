import { isAuthed } from "@/lib/auth";
import { deleteLead, listLeads, setLeadStatus } from "@/lib/data";
import { isLeadStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });

export async function GET(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const url = new URL(req.url);
  const result = await listLeads({
    status: url.searchParams.get("status") ?? undefined,
    search: url.searchParams.get("search") ?? undefined,
    page: Number(url.searchParams.get("page")) || 1,
    pageSize: Number(url.searchParams.get("pageSize")) || 10,
  });
  return Response.json(result);
}

export async function PATCH(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !isLeadStatus(body.status)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const ok = await setLeadStatus(body.id, body.status);
    return Response.json({ ok });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
  const ok = await deleteLead(id);
  return Response.json({ ok });
}