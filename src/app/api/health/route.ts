import { db } from "@/db";
import { sql } from "drizzle-orm";
import { getMongoDb, isMemoryDemoMode, isMongoMode } from "@/lib/mongo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (isMongoMode()) {
      await (await getMongoDb()).command({ ping: 1 });
    } else if (!isMemoryDemoMode()) {
      await db.execute(sql`select 1`);
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
