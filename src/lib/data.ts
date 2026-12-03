import { randomUUID } from "node:crypto";
import { and, desc, gte, ilike, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsEvents, leads, projects, subscribers } from "@/db/schema";
import { getDemoStore, initializeDemoStore } from "@/lib/demo-store";
import { COLLECTIONS, getMongoDb, isMemoryDemoMode, isMongoMode, toObjectId } from "@/lib/mongo";
import { seedDemoData } from "@/lib/seed";
import type {
  AnalyticsEvent,
  Lead,
  LeadStatus,
  Project,
  ProjectStatus,
  Subscriber,
} from "@/lib/types";
import { isLeadStatus, isProjectStatus } from "@/lib/types";
import { dayKey, dayLabel, normalizeReferrer } from "@/lib/utils";

const DAY = 24 * 60 * 60 * 1000;

/* ------------------------------------------------------------------ */
/* Demo-mode auto seeding                                              */
/* ------------------------------------------------------------------ */

let seedLock: Promise<void> | null = null;

const globalForSeed = globalThis as typeof globalThis & { __cwsSeeded?: boolean };

/** Seeds realistic demo data once, the first time data is read in demo mode. */
export function ensureDemoData(): Promise<void> {
  if (isMemoryDemoMode()) {
    initializeDemoStore();
    return Promise.resolve();
  }
  if (!isMongoMode()) {
    if (globalForSeed.__cwsSeeded) return Promise.resolve();
    if (!seedLock) {
      seedLock = (async () => {
        try {
          const rows = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(leads);
          const count = rows?.[0]?.count ?? 0;
          if (!count) await seedDemoData();
          globalForSeed.__cwsSeeded = true;
        } catch (err) {
          console.error("[demo] seeding failed:", err);
        } finally {
          seedLock = null;
        }
      })();
    }
    return seedLock;
  }
  return Promise.resolve();
}

/* ------------------------------------------------------------------ */
/* Mappers                                                             */
/* ------------------------------------------------------------------ */

/* eslint-disable @typescript-eslint/no-explicit-any */

function pgLeadToLead(r: any): Lead {
  return {
    id: String(r.id),
    name: r.name,
    email: r.email,
    phone: r.phone ?? null,
    service: r.service ?? null,
    budget: r.budget ?? null,
    message: r.message ?? "",
    status: isLeadStatus(r.status) ? r.status : "new",
    source: r.source ?? "website",
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

function mongoLeadToLead(d: any): Lead {
  return {
    id: String(d._id),
    name: String(d.name ?? ""),
    email: String(d.email ?? ""),
    phone: d.phone != null ? String(d.phone) : null,
    service: d.service != null ? String(d.service) : null,
    budget: d.budget != null ? String(d.budget) : null,
    message: d.message != null ? String(d.message) : "",
    status: isLeadStatus(d.status) ? d.status : "new",
    source: d.source != null ? String(d.source) : "website",
    createdAt:
      d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt ?? new Date()),
  };
}

function pgSubscriberToSubscriber(r: any): Subscriber {
  return {
    id: String(r.id),
    email: r.email,
    active: Boolean(r.active),
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

function mongoSubscriberToSubscriber(d: any): Subscriber {
  return {
    id: String(d._id),
    email: String(d.email ?? ""),
    active: d.active !== false,
    createdAt:
      d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt ?? new Date()),
  };
}

function pgProjectToProject(r: any): Project {
  return {
    id: String(r.id),
    title: r.title,
    client: r.client ?? null,
    category: r.category ?? "Website",
    description: r.description ?? "",
    status: isProjectStatus(r.status) ? r.status : "draft",
    url: r.url ?? null,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

function mongoProjectToProject(d: any): Project {
  return {
    id: String(d._id),
    title: String(d.title ?? ""),
    client: d.client != null ? String(d.client) : null,
    category: d.category != null ? String(d.category) : "Website",
    description: d.description != null ? String(d.description) : "",
    status: isProjectStatus(d.status) ? d.status : "draft",
    url: d.url != null ? String(d.url) : null,
    createdAt:
      d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt ?? new Date()),
  };
}

function pgEventToEvent(r: any): AnalyticsEvent {
  return {
    id: String(r.id),
    type: r.type ?? "pageview",
    path: r.path ?? "/",
    title: r.title ?? null,
    referrer: r.referrer ?? null,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
  };
}

function mongoEventToEvent(d: any): AnalyticsEvent {
  return {
    id: String(d._id),
    type: d.type != null ? String(d.type) : "pageview",
    path: d.path != null ? String(d.path) : "/",
    title: d.title != null ? String(d.title) : null,
    referrer: d.referrer != null ? String(d.referrer) : null,
    createdAt:
      d.createdAt instanceof Date ? d.createdAt.toISOString() : String(d.createdAt ?? new Date()),
  };
}

function cleanStr(v: unknown, max: number): string | null {
  if (v == null) return null;
  const s = String(v).trim();
  if (!s) return null;
  return s.length > max ? s.slice(0, max) : s;
}

/* ------------------------------------------------------------------ */
/* Leads                                                               */
/* ------------------------------------------------------------------ */

export interface ListLeadsOptions {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ListLeadsResult {
  items: Lead[];
  total: number;
  counts: Record<LeadStatus, number>;
  page: number;
  pageSize: number;
}

function zeroCounts(): Record<LeadStatus, number> {
  return { new: 0, contacted: 0, converted: 0, closed: 0 };
}

export async function listLeads(opts: ListLeadsOptions = {}): Promise<ListLeadsResult> {
  await ensureDemoData();
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(1000, Math.max(1, opts.pageSize ?? 10));
  const status = opts.status && opts.status !== "all" ? opts.status : null;
  const search = (opts.search ?? "").trim();

  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const col = mdb.collection(COLLECTIONS.leads);
    const filter: Record<string, unknown> = {};
    if (status && isLeadStatus(status)) filter.status = status;
    if (search) {
      const rx = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [{ name: rx }, { email: rx }, { message: rx }, { service: rx }, { phone: rx }];
    }
    const searchFilter: Record<string, unknown> = search
      ? {
          $or: [
            { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { message: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { service: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          ],
        }
      : {};

    const [docs, total, statusAgg, sourceAgg] = await Promise.all([
      col
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .toArray(),
      col.countDocuments(filter),
      col.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]).toArray(),
      col.aggregate([{ $group: { _id: "$source", count: { $sum: 1 } } }, { $sort: { count: -1 } }]).toArray(),
    ]);
    const counts = zeroCounts();
    for (const row of statusAgg) {
      if (isLeadStatus(row._id)) counts[row._id] = Number(row.count) || 0;
    }
    void sourceAgg;
    return { items: docs.map(mongoLeadToLead), total, counts, page, pageSize };
  }

  if (isMemoryDemoMode()) {
    const all = getDemoStore().leads;
    const matchesSearch = (lead: Lead) =>
      !search ||
      [lead.name, lead.email, lead.message, lead.service, lead.phone]
        .some((value) => value?.toLowerCase().includes(search.toLowerCase()));
    const searched = all.filter(matchesSearch);
    const counts = zeroCounts();
    for (const lead of searched) counts[lead.status] += 1;
    const filtered = status && isLeadStatus(status)
      ? searched.filter((lead) => lead.status === status)
      : searched;
    const sorted = filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const offset = (page - 1) * pageSize;
    return {
      items: sorted.slice(offset, offset + pageSize),
      total: sorted.length,
      counts,
      page,
      pageSize,
    };
  }

  const conds = [];
  if (status && isLeadStatus(status)) conds.push(sql`${leads.status} = ${status}`);
  if (search) {
    const s = `%${search}%`;
    conds.push(
      or(ilike(leads.name, s), ilike(leads.email, s), ilike(leads.message, s), ilike(leads.service, s), ilike(leads.phone, s))!
    );
  }
  const where = conds.length ? and(...conds) : undefined;

  const searchConds = [];
  if (search) {
    const s = `%${search}%`;
    searchConds.push(
      or(ilike(leads.name, s), ilike(leads.email, s), ilike(leads.message, s), ilike(leads.service, s), ilike(leads.phone, s))!
    );
  }
  const searchWhere = searchConds.length ? and(...searchConds) : undefined;

  const [rows, totalRows, statusRows] = await Promise.all([
    db
      .select()
      .from(leads)
      .where(where)
      .orderBy(desc(leads.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(where),
    db
      .select({ status: leads.status, count: sql<number>`count(*)::int` })
      .from(leads)
      .where(searchWhere)
      .groupBy(leads.status),
  ]);

  const counts = zeroCounts();
  for (const row of statusRows) {
    if (isLeadStatus(row.status)) counts[row.status] = Number(row.count) || 0;
  }

  return {
    items: rows.map(pgLeadToLead),
    total: Number(totalRows[0]?.count ?? 0),
    counts,
    page,
    pageSize,
  };
}

export interface LeadInput {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  service?: unknown;
  budget?: unknown;
  message?: unknown;
  source?: unknown;
  status?: unknown;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const name = cleanStr(input.name, 120);
  const email = cleanStr(input.email, 200);
  if (!name || !email || !email.includes("@")) {
    throw new Error("A valid name and email are required");
  }
  const status = isLeadStatus(input.status) ? input.status : "new";
  const values = {
    name,
    email: email.toLowerCase(),
    phone: cleanStr(input.phone, 40),
    service: cleanStr(input.service, 120),
    budget: cleanStr(input.budget, 60),
    message: cleanStr(input.message, 4000) ?? "",
    status,
    source: cleanStr(input.source, 60) ?? "website",
    createdAt: new Date(),
  };

  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const res = await mdb.collection(COLLECTIONS.leads).insertOne(values);
    return { ...values, createdAt: values.createdAt.toISOString(), id: String(res.insertedId) };
  }

  if (isMemoryDemoMode()) {
    const lead: Lead = { ...values, createdAt: values.createdAt.toISOString(), id: randomUUID() };
    getDemoStore().leads.unshift(lead);
    return lead;
  }

  const [row] = await db.insert(leads).values(values).returning();
  return pgLeadToLead(row);
}

export async function setLeadStatus(id: string, status: unknown): Promise<boolean> {
  if (!isLeadStatus(status)) throw new Error("Invalid status");
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb
      .collection(COLLECTIONS.leads)
      .updateOne({ _id: oid }, { $set: { status } });
    return res.matchedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const lead = getDemoStore().leads.find((item) => item.id === id);
    if (!lead) return false;
    lead.status = status;
    return true;
  }
  const rows = await db
    .update(leads)
    .set({ status })
    .where(sql`${leads.id} = ${id}::uuid`)
    .returning({ id: leads.id });
  return rows.length > 0;
}

export async function deleteLead(id: string): Promise<boolean> {
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb.collection(COLLECTIONS.leads).deleteOne({ _id: oid });
    return res.deletedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const store = getDemoStore();
    const index = store.leads.findIndex((lead) => lead.id === id);
    if (index < 0) return false;
    store.leads.splice(index, 1);
    return true;
  }
  const rows = await db
    .delete(leads)
    .where(sql`${leads.id} = ${id}::uuid`)
    .returning({ id: leads.id });
  return rows.length > 0;
}

/* ------------------------------------------------------------------ */
/* Subscribers                                                         */
/* ------------------------------------------------------------------ */

export async function listSubscribers(search = ""): Promise<Subscriber[]> {
  await ensureDemoData();
  const q = search.trim();

  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const filter = q
      ? { email: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }
      : {};
    const docs = await mdb
      .collection(COLLECTIONS.subscribers)
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();
    return docs.map(mongoSubscriberToSubscriber);
  }

  if (isMemoryDemoMode()) {
    const query = q.toLowerCase();
    return getDemoStore().subscribers
      .filter((subscriber) => subscriber.email.toLowerCase().includes(query))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 500);
  }

  let query = db.select().from(subscribers).$dynamic();
  if (q) {
    query = query.where(ilike(subscribers.email, `%${q}%`)) as typeof query;
  }
  const rows = await query.orderBy(desc(subscribers.createdAt)).limit(500);
  return rows.map(pgSubscriberToSubscriber);
}

export async function addSubscriber(emailInput: unknown): Promise<Subscriber> {
  const email = cleanStr(emailInput, 200);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address");
  }
  const normalized = email.toLowerCase();

  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const col = mdb.collection(COLLECTIONS.subscribers);
    await col.updateOne(
      { email: normalized },
      { $set: { active: true }, $setOnInsert: { email: normalized, createdAt: new Date() } },
      { upsert: true }
    );
    const doc = await col.findOne({ email: normalized });
    return mongoSubscriberToSubscriber(doc ?? { _id: normalized, email: normalized, active: true, createdAt: new Date() });
  }

  if (isMemoryDemoMode()) {
    const store = getDemoStore();
    const existing = store.subscribers.find((subscriber) => subscriber.email.toLowerCase() === normalized);
    if (existing) {
      existing.active = true;
      return existing;
    }
    const subscriber: Subscriber = {
      id: randomUUID(),
      email: normalized,
      active: true,
      createdAt: new Date().toISOString(),
    };
    store.subscribers.unshift(subscriber);
    return subscriber;
  }

  const existing = await db.select().from(subscribers).where(sql`lower(${subscribers.email}) = ${normalized}`).limit(1);
  if (existing[0]) return pgSubscriberToSubscriber(existing[0]);
  try {
    const [row] = await db
      .insert(subscribers)
      .values({ email: normalized, active: true, createdAt: new Date() })
      .returning();
    return pgSubscriberToSubscriber(row);
  } catch {
    const [row] = await db.select().from(subscribers).where(sql`lower(${subscribers.email}) = ${normalized}`).limit(1);
    return pgSubscriberToSubscriber(row);
  }
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb.collection(COLLECTIONS.subscribers).deleteOne({ _id: oid });
    return res.deletedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const store = getDemoStore();
    const index = store.subscribers.findIndex((subscriber) => subscriber.id === id);
    if (index < 0) return false;
    store.subscribers.splice(index, 1);
    return true;
  }
  const rows = await db
    .delete(subscribers)
    .where(sql`${subscribers.id} = ${id}::uuid`)
    .returning({ id: subscribers.id });
  return rows.length > 0;
}

export async function setSubscriberActive(id: string, active: boolean): Promise<boolean> {
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb
      .collection(COLLECTIONS.subscribers)
      .updateOne({ _id: oid }, { $set: { active } });
    return res.matchedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const subscriber = getDemoStore().subscribers.find((item) => item.id === id);
    if (!subscriber) return false;
    subscriber.active = active;
    return true;
  }
  const rows = await db
    .update(subscribers)
    .set({ active })
    .where(sql`${subscribers.id} = ${id}::uuid`)
    .returning({ id: subscribers.id });
  return rows.length > 0;
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export async function listProjects(): Promise<Project[]> {
  await ensureDemoData();
  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const docs = await mdb
      .collection(COLLECTIONS.projects)
      .find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray();
    return docs.map(mongoProjectToProject);
  }
  if (isMemoryDemoMode()) {
    return getDemoStore().projects
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 500);
  }
  const rows = await db.select().from(projects).orderBy(desc(projects.createdAt)).limit(500);
  return rows.map(pgProjectToProject);
}

export interface ProjectInput {
  title?: unknown;
  client?: unknown;
  category?: unknown;
  description?: unknown;
  url?: unknown;
  status?: unknown;
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const title = cleanStr(input.title, 160);
  if (!title) throw new Error("Project title is required");
  const values = {
    title,
    client: cleanStr(input.client, 120),
    category: cleanStr(input.category, 60) ?? "Website",
    description: cleanStr(input.description, 1000) ?? "",
    status: isProjectStatus(input.status) ? input.status : "draft",
    url: cleanStr(input.url, 300),
    createdAt: new Date(),
  };
  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const res = await mdb.collection(COLLECTIONS.projects).insertOne(values);
    return { ...values, createdAt: values.createdAt.toISOString(), id: String(res.insertedId) };
  }
  if (isMemoryDemoMode()) {
    const project: Project = { ...values, createdAt: values.createdAt.toISOString(), id: randomUUID() };
    getDemoStore().projects.unshift(project);
    return project;
  }
  const [row] = await db.insert(projects).values(values).returning();
  return pgProjectToProject(row);
}

export async function setProjectStatus(id: string, status: unknown): Promise<boolean> {
  if (!isProjectStatus(status)) throw new Error("Invalid status");
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb
      .collection(COLLECTIONS.projects)
      .updateOne({ _id: oid }, { $set: { status } });
    return res.matchedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const project = getDemoStore().projects.find((item) => item.id === id);
    if (!project) return false;
    project.status = status;
    return true;
  }
  const rows = await db
    .update(projects)
    .set({ status })
    .where(sql`${projects.id} = ${id}::uuid`)
    .returning({ id: projects.id });
  return rows.length > 0;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (isMongoMode()) {
    const oid = await toObjectId(id);
    if (!oid) return false;
    const mdb = await getMongoDb();
    const res = await mdb.collection(COLLECTIONS.projects).deleteOne({ _id: oid });
    return res.deletedCount > 0;
  }
  if (isMemoryDemoMode()) {
    const store = getDemoStore();
    const index = store.projects.findIndex((project) => project.id === id);
    if (index < 0) return false;
    store.projects.splice(index, 1);
    return true;
  }
  const rows = await db
    .delete(projects)
    .where(sql`${projects.id} = ${id}::uuid`)
    .returning({ id: projects.id });
  return rows.length > 0;
}

/* ------------------------------------------------------------------ */
/* Analytics                                                           */
/* ------------------------------------------------------------------ */

export async function trackEvent(input: {
  path?: unknown;
  title?: unknown;
  referrer?: unknown;
  type?: unknown;
}): Promise<void> {
  const path = cleanStr(input.path, 300) ?? "/";
  const values = {
    type: cleanStr(input.type, 40) ?? "pageview",
    path,
    title: cleanStr(input.title, 200),
    referrer: cleanStr(input.referrer, 300),
    createdAt: new Date(),
  };
  if (isMongoMode()) {
    const mdb = await getMongoDb();
    await mdb.collection(COLLECTIONS.analytics).insertOne(values);
    return;
  }
  if (isMemoryDemoMode()) {
    getDemoStore().events.unshift({
      ...values,
      id: randomUUID(),
      createdAt: values.createdAt.toISOString(),
    });
    return;
  }
  await db.insert(analyticsEvents).values(values);
}

export interface AnalyticsSummary {
  days: number;
  totalViews: number;
  daily: { label: string; views: number }[];
  topPages: { path: string; views: number }[];
  referrers: { referrer: string; views: number }[];
  recent: AnalyticsEvent[];
}

export async function getAnalytics(days = 14): Promise<AnalyticsSummary> {
  await ensureDemoData();
  const span = Math.min(90, Math.max(1, days));
  const since = new Date(Date.now() - span * DAY);

  let events: AnalyticsEvent[];
  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const docs = await mdb
      .collection(COLLECTIONS.analytics)
      .find({ createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .limit(5000)
      .toArray();
    events = docs.map(mongoEventToEvent);
  } else if (isMemoryDemoMode()) {
    events = getDemoStore().events
      .filter((event) => new Date(event.createdAt) >= since)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5000);
  } else {
    const rows = await db
      .select()
      .from(analyticsEvents)
      .where(gte(analyticsEvents.createdAt, since))
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(5000);
    events = rows.map(pgEventToEvent);
  }

  // Daily buckets
  const counts = new Map<string, number>();
  for (const e of events) {
    const key = dayKey(new Date(e.createdAt));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const daily: { label: string; views: number }[] = [];
  const today = new Date();
  for (let i = span - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY);
    daily.push({ label: dayLabel(d), views: counts.get(dayKey(d)) ?? 0 });
  }

  // Top pages
  const pageCounts = new Map<string, number>();
  for (const e of events) pageCounts.set(e.path, (pageCounts.get(e.path) ?? 0) + 1);
  const topPages = [...pageCounts.entries()]
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  // Referrers
  const refCounts = new Map<string, number>();
  for (const e of events) {
    const key = normalizeReferrer(e.referrer);
    refCounts.set(key, (refCounts.get(key) ?? 0) + 1);
  }
  const referrers = [...refCounts.entries()]
    .map(([referrer, views]) => ({ referrer, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  return {
    days: span,
    totalViews: events.length,
    daily,
    topPages,
    referrers,
    recent: events.slice(0, 12),
  };
}

/* ------------------------------------------------------------------ */
/* Dashboard stats                                                     */
/* ------------------------------------------------------------------ */

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  leadsThisWeek: number;
  totalSubscribers: number;
  activeSubscribers: number;
  totalProjects: number;
  liveProjects: number;
  views30d: number;
  viewsPrev30d: number;
  trend: { label: string; leads: number }[];
  byStatus: { name: string; value: number }[];
  bySource: { source: string; count: number }[];
  recentLeads: Lead[];
  recentSubscribers: Subscriber[];
  topPages: { path: string; views: number }[];
}

function buildTrend(dates: Date[], days: number): { label: string; leads: number }[] {
  const counts = new Map<string, number>();
  for (const d of dates) counts.set(dayKey(d), (counts.get(dayKey(d)) ?? 0) + 1);
  const out: { label: string; leads: number }[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY);
    out.push({ label: dayLabel(d), leads: counts.get(dayKey(d)) ?? 0 });
  }
  return out;
}

export async function getStats(): Promise<DashboardStats> {
  await ensureDemoData();
  const now = Date.now();
  const since7 = new Date(now - 7 * DAY);
  const since30 = new Date(now - 30 * DAY);
  const since60 = new Date(now - 60 * DAY);

  if (isMongoMode()) {
    const mdb = await getMongoDb();
    const leadsCol = mdb.collection(COLLECTIONS.leads);
    const subsCol = mdb.collection(COLLECTIONS.subscribers);
    const projCol = mdb.collection(COLLECTIONS.projects);
    const eventsCol = mdb.collection(COLLECTIONS.analytics);

    const [
      totalLeads, newLeads, leads7, trendDocs, statusAgg, sourceAgg,
      totalSubscribers, activeSubscribers, totalProjects, liveProjects,
      views30d, viewsPrev30d, recentLeadDocs, recentSubDocs, topPageAgg,
    ] = await Promise.all([
      leadsCol.countDocuments({}),
      leadsCol.countDocuments({ status: "new" }),
      leadsCol.countDocuments({ createdAt: { $gte: since7 } }),
      leadsCol.find({ createdAt: { $gte: since30 } }, { projection: { createdAt: 1 } }).toArray(),
      leadsCol.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]).toArray(),
      leadsCol.aggregate([{ $group: { _id: "$source", count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 5 }]).toArray(),
      subsCol.countDocuments({}),
      subsCol.countDocuments({ active: { $ne: false } }),
      projCol.countDocuments({}),
      projCol.countDocuments({ status: "live" }),
      eventsCol.countDocuments({ createdAt: { $gte: since30 } }),
      eventsCol.countDocuments({ createdAt: { $gte: since60, $lt: since30 } }),
      leadsCol.find({}).sort({ createdAt: -1 }).limit(6).toArray(),
      subsCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      eventsCol
        .aggregate([
          { $match: { createdAt: { $gte: since30 } } },
          { $group: { _id: "$path", views: { $sum: 1 } } },
          { $sort: { views: -1 } },
          { $limit: 5 },
        ])
        .toArray(),
    ]);

    const byStatus = zeroCounts();
    for (const row of statusAgg) if (isLeadStatus(row._id)) byStatus[row._id] = Number(row.count) || 0;

    return {
      totalLeads, newLeads, leadsThisWeek: leads7,
      totalSubscribers, activeSubscribers, totalProjects, liveProjects,
      views30d, viewsPrev30d,
      trend: buildTrend(trendDocs.map((d) => (d.createdAt instanceof Date ? d.createdAt : new Date())), 30),
      byStatus: (["new", "contacted", "converted", "closed"] as LeadStatus[]).map((s) => ({
        name: s.charAt(0).toUpperCase() + s.slice(1),
        value: byStatus[s],
      })),
      bySource: sourceAgg.map((r) => ({ source: String(r._id ?? "unknown"), count: Number(r.count) || 0 })),
      recentLeads: recentLeadDocs.map(mongoLeadToLead),
      recentSubscribers: recentSubDocs.map(mongoSubscriberToSubscriber),
      topPages: topPageAgg.map((r) => ({ path: String(r._id ?? "/"), views: Number(r.views) || 0 })),
    };
  }

  if (isMemoryDemoMode()) {
    const store = getDemoStore();
    const allLeads = store.leads;
    const allSubscribers = store.subscribers;
    const allProjects = store.projects;
    const allEvents = store.events;
    const recentLeads = allLeads
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);
    const recentSubscribers = allSubscribers
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
    const statusCounts = zeroCounts();
    const sourceCounts = new Map<string, number>();
    for (const lead of allLeads) {
      statusCounts[lead.status] += 1;
      sourceCounts.set(lead.source, (sourceCounts.get(lead.source) ?? 0) + 1);
    }
    const views30d = allEvents.filter((event) => new Date(event.createdAt) >= since30).length;
    const viewsPrev30d = allEvents.filter((event) => {
      const created = new Date(event.createdAt);
      return created >= since60 && created < since30;
    }).length;
    const pageCounts = new Map<string, number>();
    for (const event of allEvents) {
      if (new Date(event.createdAt) >= since30) {
        pageCounts.set(event.path, (pageCounts.get(event.path) ?? 0) + 1);
      }
    }

    return {
      totalLeads: allLeads.length,
      newLeads: statusCounts.new,
      leadsThisWeek: allLeads.filter((lead) => new Date(lead.createdAt) >= since7).length,
      totalSubscribers: allSubscribers.length,
      activeSubscribers: allSubscribers.filter((subscriber) => subscriber.active).length,
      totalProjects: allProjects.length,
      liveProjects: allProjects.filter((project) => project.status === "live").length,
      views30d,
      viewsPrev30d,
      trend: buildTrend(
        allLeads
          .filter((lead) => new Date(lead.createdAt) >= since30)
          .map((lead) => new Date(lead.createdAt)),
        30
      ),
      byStatus: (["new", "contacted", "converted", "closed"] as LeadStatus[]).map((status) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: statusCounts[status],
      })),
      bySource: [...sourceCounts.entries()]
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
      recentLeads,
      recentSubscribers,
      topPages: [...pageCounts.entries()]
        .map(([path, views]) => ({ path, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5),
    };
  }

  const [
    totalRow, newRow, weekRow, trendRows, statusRows, sourceRows,
    subsRow, activeSubsRow, projRow, liveProjRow,
    viewsRow, prevViewsRow, recentLeadsRows, recentSubsRows, topPageRows,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(leads),
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(sql`${leads.status} = 'new'`),
    db.select({ count: sql<number>`count(*)::int` }).from(leads).where(gte(leads.createdAt, since7)),
    db.select({ createdAt: leads.createdAt }).from(leads).where(gte(leads.createdAt, since30)),
    db.select({ status: leads.status, count: sql<number>`count(*)::int` }).from(leads).groupBy(leads.status),
    db
      .select({ source: leads.source, count: sql<number>`count(*)::int` })
      .from(leads)
      .groupBy(leads.source)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    db.select({ count: sql<number>`count(*)::int` }).from(subscribers),
    db.select({ count: sql<number>`count(*)::int` }).from(subscribers).where(sql`${subscribers.active} = true`),
    db.select({ count: sql<number>`count(*)::int` }).from(projects),
    db.select({ count: sql<number>`count(*)::int` }).from(projects).where(sql`${projects.status} = 'live'`),
    db.select({ count: sql<number>`count(*)::int` }).from(analyticsEvents).where(gte(analyticsEvents.createdAt, since30)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(analyticsEvents)
      .where(and(gte(analyticsEvents.createdAt, since60), lt(analyticsEvents.createdAt, since30))),
    db.select().from(leads).orderBy(desc(leads.createdAt)).limit(6),
    db.select().from(subscribers).orderBy(desc(subscribers.createdAt)).limit(5),
    db
      .select({ path: analyticsEvents.path, views: sql<number>`count(*)::int` })
      .from(analyticsEvents)
      .where(gte(analyticsEvents.createdAt, since30))
      .groupBy(analyticsEvents.path)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
  ]);

  const byStatus = zeroCounts();
  for (const row of statusRows) if (isLeadStatus(row.status)) byStatus[row.status] = Number(row.count) || 0;

  return {
    totalLeads: Number(totalRow[0]?.count ?? 0),
    newLeads: Number(newRow[0]?.count ?? 0),
    leadsThisWeek: Number(weekRow[0]?.count ?? 0),
    totalSubscribers: Number(subsRow[0]?.count ?? 0),
    activeSubscribers: Number(activeSubsRow[0]?.count ?? 0),
    totalProjects: Number(projRow[0]?.count ?? 0),
    liveProjects: Number(liveProjRow[0]?.count ?? 0),
    views30d: Number(viewsRow[0]?.count ?? 0),
    viewsPrev30d: Number(prevViewsRow[0]?.count ?? 0),
    trend: buildTrend(trendRows.map((r) => r.createdAt), 30),
    byStatus: (["new", "contacted", "converted", "closed"] as LeadStatus[]).map((s) => ({
      name: s.charAt(0).toUpperCase() + s.slice(1),
      value: byStatus[s],
    })),
    bySource: sourceRows.map((r) => ({ source: r.source ?? "unknown", count: Number(r.count) || 0 })),
    recentLeads: recentLeadsRows.map(pgLeadToLead),
    recentSubscribers: recentSubsRows.map(pgSubscriberToSubscriber),
    topPages: topPageRows.map((r) => ({ path: r.path, views: Number(r.views) || 0 })),
  };
}
