import { isAuthed } from "@/lib/auth";
import { addSubscriber, deleteSubscriber, listSubscribers, setSubscriberActive } from "@/lib/data";

export const dynamic = "force-dynamic";

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });

export async function GET(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const url = new URL(req.url);
  const items = await listSubscribers(url.searchParams.get("search") ?? "");
  return Response.json({ items });
}

export async function POST(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const body = await req.json().catch(() => null);
  try {
    const item = await addSubscriber(body?.email);
    return Response.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string" || typeof body.active !== "boolean") {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const ok = await setSubscriberActive(body.id, body.active);
  return Response.json({ ok });
}

export async function DELETE(req: Request) {
  if (!(await isAuthed())) return unauthorized();
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
  const ok = await deleteSubscriber(id);
  return Response.json({ ok });
}