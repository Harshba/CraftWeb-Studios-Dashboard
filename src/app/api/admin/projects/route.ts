import { isAuthed } from "@/lib/auth";
import { createProject, deleteProject, listProjects, setProjectStatus } from "@/lib/data";
import { isProjectStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });

export async function GET() {
  if (!(await isAuthed())) return unauthorized();
  const items = await listProjects();
  return Response.json({ items });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const body = await req.json().catch(() => null);
  try {
    const item = await createProject(body ?? {});
    return Response.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !isProjectStatus(body.status)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  try {
    const ok = await setProjectStatus(body.id, body.status);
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
  const ok = await deleteProject(id);
  return Response.json({ ok });
}