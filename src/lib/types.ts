export type LeadStatus = "new" | "contacted" | "converted" | "closed";
export type ProjectStatus = "live" | "draft" | "archived";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  budget: string | null;
  message: string;
  status: LeadStatus;
  source: string;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  client: string | null;
  category: string;
  description: string;
  status: ProjectStatus;
  url: string | null;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  type: string;
  path: string;
  title: string | null;
  referrer: string | null;
  createdAt: string;
}

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "converted", "closed"];

export const PROJECT_STATUSES: ProjectStatus[] = ["live", "draft", "archived"];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  converted: "Converted",
  closed: "Closed",
};

/** Tailwind classes for status pills */
export const STATUS_PILL: Record<LeadStatus, string> = {
  new: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  contacted: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  converted: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  closed: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20",
};

/** Chart colors per status */
export const STATUS_CHART_COLOR: Record<LeadStatus, string> = {
  new: "#0ea5e9",
  contacted: "#f59e0b",
  converted: "#10b981",
  closed: "#94a3b8",
};

export const PROJECT_STATUS_PILL: Record<ProjectStatus, string> = {
  live: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  draft: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20",
  archived: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20",
};

export function isLeadStatus(v: unknown): v is LeadStatus {
  return typeof v === "string" && (LEAD_STATUSES as string[]).includes(v);
}

export function isProjectStatus(v: unknown): v is ProjectStatus {
  return typeof v === "string" && (PROJECT_STATUSES as string[]).includes(v);
}