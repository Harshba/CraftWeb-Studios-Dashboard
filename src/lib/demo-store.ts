import { randomUUID } from "node:crypto";
import type { AnalyticsEvent, Lead, Project, Subscriber } from "@/lib/types";
import { LEADS, PAGE_PATHS, PROJECT_SEEDS, REFERRERS, SUBSCRIBER_SEEDS } from "@/lib/seed";

const DAY = 24 * 60 * 60 * 1000;

let initialized = false;
let leads: Lead[] = [];
let subscribers: Subscriber[] = [];
let projects: Project[] = [];
let events: AnalyticsEvent[] = [];

export function initializeDemoStore(): void {
  if (initialized) return;
  const now = Date.now();

  leads = LEADS.map((lead) => ({
    id: randomUUID(),
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    service: lead.service,
    budget: lead.budget,
    message: lead.message,
    status: lead.status,
    source: lead.source,
    createdAt: new Date(now - lead.daysAgo * DAY).toISOString(),
  }));
  subscribers = SUBSCRIBER_SEEDS.map((subscriber) => ({
    id: randomUUID(),
    email: subscriber.email,
    active: subscriber.active,
    createdAt: new Date(now - subscriber.daysAgo * DAY).toISOString(),
  }));
  projects = PROJECT_SEEDS.map((project) => ({
    id: randomUUID(),
    title: project.title,
    client: project.client,
    category: project.category,
    description: project.description,
    status: project.status,
    url: project.url,
    createdAt: new Date(now - project.daysAgo * DAY).toISOString(),
  }));

  events = [];
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const date = new Date(now - daysAgo * DAY);
    const count = (date.getDay() === 0 || date.getDay() === 6 ? 28 : 48) + (daysAgo % 11);
    for (let index = 0; index < count; index++) {
      events.push({
        id: randomUUID(),
        type: "pageview",
        path: PAGE_PATHS[(index + daysAgo) % PAGE_PATHS.length].path,
        title: null,
        referrer: REFERRERS[(index * 3 + daysAgo) % REFERRERS.length].referrer,
        createdAt: new Date(now - daysAgo * DAY - index * 60_000).toISOString(),
      });
    }
  }

  initialized = true;
}

export function clearDemoStore(): void {
  initialized = false;
  leads = [];
  subscribers = [];
  projects = [];
  events = [];
}

export function getDemoStore(): {
  leads: Lead[];
  subscribers: Subscriber[];
  projects: Project[];
  events: AnalyticsEvent[];
} {
  initializeDemoStore();
  return { leads, subscribers, projects, events };
}
