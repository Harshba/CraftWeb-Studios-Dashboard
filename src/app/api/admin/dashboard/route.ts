import { isAuthed } from "@/lib/auth";
import { getStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const stats = await getStats();
  return Response.json(stats, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
