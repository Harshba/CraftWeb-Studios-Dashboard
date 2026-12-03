import { isAuthed } from "@/lib/auth";
import { clearDemoData, seedDemoData } from "@/lib/seed";
import { isMongoMode } from "@/lib/mongo";

export const dynamic = "force-dynamic";

/**
 * Resets the demo dataset (demo mode only). Refuses to run when a real
 * MongoDB is connected so live data is never touched.
 */
export async function POST() {
  if (!(await isAuthed())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isMongoMode()) {
    return Response.json(
      { error: "Demo reset is not available while MongoDB is connected." },
      { status: 400 }
    );
  }
  await clearDemoData();
  await seedDemoData();
  return Response.json({ ok: true });
}