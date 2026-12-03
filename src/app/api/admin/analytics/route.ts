import { isAuthed } from "@/lib/auth";
import { getAnalytics } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const days = Number(url.searchParams.get("days")) || 14;
  const summary = await getAnalytics(days);
  return Response.json(summary);
}