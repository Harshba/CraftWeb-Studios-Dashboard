/**
 * MongoDB access layer for the CraftWeb admin dashboard.
 *
 * When MONGODB_URI is set, dashboard data is read from and written to MongoDB.
 * Demo mode uses PostgreSQL when DATABASE_URL is set, otherwise an in-memory
 * preview store.
 *
 * Optional collection-name overrides:
 *   MONGODB_LEADS_COLLECTION (default: "leads")
 *   MONGODB_SUBSCRIBERS_COLLECTION (default: "subscribers")
 *   MONGODB_PROJECTS_COLLECTION (default: "projects")
 *   MONGODB_ANALYTICS_COLLECTION (default: "analytics")
 */

export function isMongoMode(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

export function isMemoryDemoMode(): boolean {
  return !isMongoMode() && !process.env.DATABASE_URL?.trim();
}

export const COLLECTIONS = {
  leads: process.env.MONGODB_LEADS_COLLECTION || "leads",
  subscribers: process.env.MONGODB_SUBSCRIBERS_COLLECTION || "subscribers",
  projects: process.env.MONGODB_PROJECTS_COLLECTION || "projects",
  analytics: process.env.MONGODB_ANALYTICS_COLLECTION || "analytics",
} as const;

type MongoClientLike = import("mongodb").MongoClient;

const globalForMongo = globalThis as typeof globalThis & {
  __cwsMongoClient?: Promise<MongoClientLike>;
};

/** Lazily connect to MongoDB and return the database object. */
export async function getMongoDb(): Promise<import("mongodb").Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    throw new Error("MONGODB_URI is not configured");
  }
  if (!globalForMongo.__cwsMongoClient) {
    const { MongoClient } = await import("mongodb");
    const client = new MongoClient(uri.trim());
    globalForMongo.__cwsMongoClient = client.connect().then((c) => c);
  }
  const client = await globalForMongo.__cwsMongoClient;

  // Use the database from the connection string when present, else "craftweb".
  let dbName = "craftweb";
  try {
    const parsed = new URL(uri.trim());
    const pathDb = parsed.pathname.replace(/^\//, "").split("?")[0];
    if (pathDb) dbName = pathDb;
  } catch {
    // keep default
  }
  return client.db(dbName);
}

/** Convert a string id into an ObjectId (returns null when invalid). */
export async function toObjectId(
  id: string
): Promise<import("mongodb").ObjectId | null> {
  try {
    const { ObjectId } = await import("mongodb");
    return new ObjectId(id);
  } catch {
    return null;
  }
}

/** Masked connection info for the settings page (never exposes credentials). */
export function mongoConnectionInfo(): { host: string; dbName: string } | null {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) return null;
  try {
    const parsed = new URL(uri.trim());
    const host = parsed.hostname;
    const port = parsed.port ? `:${parsed.port}` : "";
    let dbName = "craftweb";
    const pathDb = parsed.pathname.replace(/^\//, "");
    if (pathDb) dbName = pathDb;
    return { host: `${host}${port}`, dbName };
  } catch {
    return { host: "(configured)", dbName: "craftweb" };
  }
}