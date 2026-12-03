import { db } from "@/db";
import { analyticsEvents, leads, projects, subscribers } from "@/db/schema";

/**
 * Demo-mode seed data that mirrors what a web-studio website typically
 * collects: contact/inquiry leads, newsletter subscribers, portfolio
 * projects and pageview analytics. Only used when MONGODB_URI is not set.
 */

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

export type LeadSeed = {
  name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  source: string;
  status: "new" | "contacted" | "converted" | "closed";
  daysAgo: number;
  message: string;
};

export const LEADS: LeadSeed[] = [
  {
    name: "Rahul Sharma", email: "rahul.sharma@edgepeak.in", phone: "+91 98765 43210",
    service: "E-Commerce Store", budget: "₹25k – ₹50k", source: "google", status: "contacted", daysAgo: 0,
    message: "Hi, we run a spice export business and want an online store with international payments. We have around 120 products. Can you help with catalog setup and payment gateway integration?",
  },
  {
    name: "Priya Patel", email: "priya@blossomstudio.co", phone: "+91 91234 56780",
    service: "Website Design", budget: "₹10k – ₹25k", source: "instagram", status: "new", daysAgo: 0,
    message: "Looking for a clean, minimal portfolio website for my interior design studio. I need about 5 pages with a gallery section. What would the timeline be?",
  },
  {
    name: "Amit Verma", email: "amit.verma@fitzonegym.com", phone: "+91 99887 76655",
    service: "Gym & Fitness Website", budget: "Under ₹10k", source: "referral", status: "new", daysAgo: 1,
    message: "We need a website for our new gym branch with membership plans, trainer profiles and a contact form. Prefer something on a tight budget.",
  },
  {
    name: "Sneha Iyer", email: "sneha.iyer@luminaclinic.in", phone: "+91 90909 80807",
    service: "Landing Page", budget: "₹10k – ₹25k", source: "google", status: "converted", daysAgo: 2,
    message: "Need a high-converting landing page for a dental clinic campaign. Google Ads starts next week so we need this quickly.",
  },
  {
    name: "Vikram Singh", email: "vikram@singhrealestate.in", phone: "+91 98111 22334",
    service: "Corporate Website", budget: "₹50k+", source: "website", status: "contacted", daysAgo: 3,
    message: "Real estate group needs a corporate website with property listings, agent pages and an ROI calculator. We have 40+ listings to import.",
  },
  {
    name: "Ananya Gupta", email: "ananya.g@craftynosh.com", phone: "+91 97654 32100",
    service: "Logo & Branding", budget: "Under ₹10k", source: "instagram", status: "new", daysAgo: 3,
    message: "Hi! Starting a home bakery and need a logo + basic branding kit. Also want to know if you can build a simple ordering page later.",
  },
  {
    name: "Deepak Malhotra", email: "rohit.mehta@cloudninesolutions.com", phone: "+91 98220 11223",
    service: "Website Redesign", budget: "₹25k – ₹50k", source: "linkedin", status: "contacted", daysAgo: 5,
    message: "Our 6-year-old website looks outdated and is not mobile friendly. Looking for a redesign that keeps our SEO rankings intact.",
  },
  {
    name: "Kavita Joshi", email: "kavita.joshi@vidyacoaching.in", phone: "+91 90090 80706",
    service: "Education Website", budget: "₹10k – ₹25k", source: "referral", status: "new", daysAgo: 6,
    message: "Coaching institute needs a site with course listings, faculty section, results/testimonials and a student login area.",
  },
  {
    name: "Arjun Nair", email: "arjun@nairstudio.design", phone: "+91 94470 33221",
    service: "Portfolio Website", budget: "Under ₹10k", source: "instagram", status: "converted", daysAgo: 7,
    message: "Freelance product designer here. Need a sleek portfolio site to showcase case studies. Would love a custom about page too.",
  },
  {
    name: "Sara Khan", email: "sara.khan@glowskinclinic.in", phone: "+91 96655 44332",
    service: "Landing Page", budget: "₹10k – ₹25k", source: "instagram", status: "new", daysAgo: 9,
    message: "Skincare brand launching a new serum. Need a landing page with before/after gallery, reviews section and a WhatsApp booking button.",
  },
  {
    name: "Aditya Rao", email: "aditya.rao@raolawassociates.com", phone: "+91 98800 99112",
    service: "Corporate Website", budget: "₹25k – ₹50k", source: "website", status: "contacted", daysAgo: 10,
    message: "Law firm needs a professional, trust-building website. Practice areas, attorney bios, consultation booking and a blog.",
  },
  {
    name: "Meera Krishnan", email: "meera@krishnanfoods.com", phone: "+91 90420 55667",
    service: "Website Design", budget: "₹10k – ₹25k", source: "referral", status: "new", daysAgo: 12,
    message: "Organic food brand needs an e-catalog website with story-driven pages. We sell via WhatsApp so please integrate that.",
  },
  {
    name: "Karan Kapoor", email: "karan.kapoor@kapoorauto.in", phone: "+91 98100 44556",
    service: "Website Redesign", budget: "₹25k – ₹50k", source: "google", status: "converted", daysAgo: 13,
    message: "Car dealership wants a modern website with inventory filter, EMI calculator and a test-drive booking form.",
  },
  {
    name: "Pooja Shah", email: "pooja.shah@shahinteriors.in", phone: "+91 99250 66778",
    service: "Portfolio Website", budget: "Under ₹10k", source: "instagram", status: "new", daysAgo: 15,
    message: "Interior designer looking for an elegant one-pager with Instagram feed integration and a contact form.",
  },
  {
    name: "Nikhil Desai", email: "nikhil@desaifintech.com", phone: "+91 98989 77665",
    service: "Startup Website", budget: "₹25k – ₹50k", source: "linkedin", status: "contacted", daysAgo: 17,
    message: "Fintech startup needs a marketing website + waitlist page before our seed round announcement next month.",
  },
  {
    name: "Ishita Banerjee", email: "ishita.b@ishitacakes.in", phone: "+91 98300 12345",
    service: "E-Commerce Store", budget: "₹10k – ₹25k", source: "instagram", status: "new", daysAgo: 19,
    message: "Home baker wants an online cake store with a delivery date picker and a custom cake builder form.",
  },
  {
    name: "Sanjay Reddy", email: "sanjay@reddytravels.co.in", phone: "+91 90000 81234",
    service: "Travel Website", budget: "₹25k – ₹50k", source: "google", status: "converted", daysAgo: 21,
    message: "Travel agency needs a tour packages website with itinerary downloads, gallery and an enquiry system per package.",
  },
  {
    name: "Tanvi Kulkarni", email: "tanvi.k@tanvicrafts.com", phone: "+91 97300 45612",
    service: "Landing Page", budget: "Under ₹10k", source: "referral", status: "closed", daysAgo: 24,
    message: "Handcraft marketplace pilot — need a simple landing page to collect early interest via a form.",
  },
  {
    name: "Manish Agarwal", email: "manish@agarwaljewellers.in", phone: "+91 98450 90807",
    service: "Corporate Website", budget: "₹50k+", source: "website", status: "contacted", daysAgo: 27,
    message: "Jewellery showroom chain wants a premium website with product showcase, store locator and anniversary booking.",
  },
  {
    name: "Divya Menon", email: "divya.menon@urbancafelife.in", phone: "+91 96111 23456",
    service: "Restaurant Website", budget: "₹10k – ₹25k", source: "google", status: "converted", daysAgo: 29,
    message: "Cafe chain needs a website with menu, online reservations and franchise enquiry form. We have photos ready.",
  },
];

export const SUBSCRIBER_SEEDS: { email: string; daysAgo: number; active: boolean }[] = [
  { email: "aarav.sharma@gmail.com", daysAgo: 0, active: true },
  { email: "fonts.fab@gmail.com", daysAgo: 1, active: true },
  { email: "hello@thimblecraft.co", daysAgo: 2, active: true },
  { email: "nina.dsouza@outlook.com", daysAgo: 4, active: true },
  { email: "startup.india@proton.me", daysAgo: 6, active: true },
  { email: "rahul.designs@gmail.com", daysAgo: 8, active: true },
  { email: "marketing@brijesolutions.in", daysAgo: 11, active: true },
  { email: "thea11ydev@gmail.com", daysAgo: 13, active: false },
  { email: "kiran.kumar@zoho.com", daysAgo: 16, active: true },
  { email: "studio@paperandink.design", daysAgo: 19, active: true },
  { email: "webflow.fan@yahoo.com", daysAgo: 22, active: true },
  { email: "devansh.mishra@gmail.com", daysAgo: 25, active: true },
  { email: "growth@scaleuplabs.io", daysAgo: 28, active: false },
  { email: "ananya.events@gmail.com", daysAgo: 31, active: true },
  { email: "contact@merakistudio.in", daysAgo: 35, active: true },
  { email: "john.abstract@gmail.com", daysAgo: 39, active: true },
];

export const PROJECT_SEEDS = [
  {
    title: "EdgePeak Spices — Online Store", client: "EdgePeak Exports", category: "E-Commerce", status: "live" as const,
    url: "https://edgepeakspices.example.com", daysAgo: 42,
    description: "Full-featured spice export store with 120+ products, multi-currency checkout and WhatsApp order sync.",
  },
  {
    title: "Blossom Interior Studio", client: "Blossom Studio", category: "Portfolio", status: "live" as const,
    url: "https://blossomstudio.example.com", daysAgo: 38,
    description: "Minimal portfolio website with project galleries, process pages and an enquiry form.",
  },
  {
    title: "FitZone Gym", client: "FitZone Fitness", category: "Corporate", status: "live" as const,
    url: "https://fitzonegym.example.com", daysAgo: 30,
    description: "Branch website with membership plans, trainer profiles and class schedule.",
  },
  {
    title: "Lumina Dental Clinic", client: "Lumina Clinic", category: "Landing Page", status: "draft" as const,
    url: null, daysAgo: 12,
    description: "High-converting campaign landing page for Google Ads — design approved, awaiting content.",
  },
  {
    title: "Singh Realty Group", client: "Singh Realty", category: "Corporate", status: "live" as const,
    url: "https://singhrealestate.example.com", daysAgo: 55,
    description: "Corporate site with 40+ property listings, agent pages and an ROI calculator.",
  },
  {
    title: "Vidya Coaching Institute", client: "Vidya Classes", category: "Education", status: "draft" as const,
    url: null, daysAgo: 8,
    description: "Education website with course listings, results section and student login area.",
  },
  {
    title: "Kapoor Motors", client: "Kapoor Auto", category: "Redesign", status: "archived" as const,
    url: "https://kapoorauto.example.com", daysAgo: 90,
    description: "Dealership redesign with inventory filters and EMI calculator. Superseded by the 2026 refresh.",
  },
  {
    title: "Glow Skin Clinic", client: "Glow Skin", category: "Landing Page", status: "live" as const,
    url: "https://glowskinclinic.example.com", daysAgo: 20,
    description: "Product launch page with before/after gallery, reviews and WhatsApp booking.",
  },
];

export const PAGE_PATHS: { path: string; weight: number }[] = [
  { path: "/", weight: 30 },
  { path: "/services", weight: 16 },
  { path: "/portfolio", weight: 13 },
  { path: "/about", weight: 10 },
  { path: "/contact", weight: 10 },
  { path: "/pricing", weight: 9 },
  { path: "/blog", weight: 7 },
  { path: "/services/web-design", weight: 5 },
  { path: "/services/ecommerce", weight: 4 },
  { path: "/careers", weight: 3 },
];

export const REFERRERS = [
  { referrer: null, weight: 38 },
  { referrer: "https://www.google.com/", weight: 26 },
  { referrer: "https://www.instagram.com/", weight: 14 },
  { referrer: "https://www.facebook.com/", weight: 8 },
  { referrer: "https://www.linkedin.com/", weight: 8 },
  { referrer: "https://www.bing.com/", weight: 6 },
];

function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

export async function clearDemoData(): Promise<void> {
  if (!process.env.DATABASE_URL?.trim()) {
    const { clearDemoStore } = await import("@/lib/demo-store");
    clearDemoStore();
    return;
  }
  await db.delete(analyticsEvents);
  await db.delete(leads);
  await db.delete(subscribers);
  await db.delete(projects);
}

/** Inserts a realistic demo dataset. Only called in demo mode. */
export async function seedDemoData(): Promise<void> {
  if (!process.env.DATABASE_URL?.trim()) {
    const { initializeDemoStore } = await import("@/lib/demo-store");
    initializeDemoStore();
    return;
  }
  const now = Date.now();

  await db.insert(leads).values(
    LEADS.map((lead) => ({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      service: lead.service,
      budget: lead.budget,
      message: lead.message,
      status: lead.status,
      source: lead.source,
      createdAt: new Date(now - lead.daysAgo * DAY - Math.floor(Math.random() * 10) * HOUR),
    }))
  );

  await db.insert(subscribers).values(
    SUBSCRIBER_SEEDS.map((s) => ({
      email: s.email,
      active: s.active,
      createdAt: new Date(now - s.daysAgo * DAY - Math.floor(Math.random() * 20) * HOUR),
    }))
  );

  await db.insert(projects).values(
    PROJECT_SEEDS.map((p) => ({
      title: p.title,
      client: p.client,
      category: p.category,
      description: p.description,
      status: p.status,
      url: p.url,
      createdAt: new Date(now - p.daysAgo * DAY),
    }))
  );

  // ~14 days of pageview events with a realistic weekly rhythm.
  const events: {
    type: string;
    path: string;
    title: string | null;
    referrer: string | null;
    createdAt: Date;
  }[] = [];

  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const date = new Date(now - daysAgo * DAY);
    const weekday = date.getDay();
    const isWeekend = weekday === 0 || weekday === 6;
    const base = isWeekend ? 22 : 42;
    const count = base + Math.floor(Math.random() * 26);
    for (let i = 0; i < count; i++) {
      const { path } = pickWeighted(PAGE_PATHS);
      const { referrer } = pickWeighted(REFERRERS);
      events.push({
        type: "pageview",
        path,
        title: null,
        referrer,
        createdAt: new Date(
          now - daysAgo * DAY - Math.floor(Math.random() * 22) * HOUR - Math.floor(Math.random() * 60) * 60000
        ),
      });
    }
  }

  // Insert in chunks to keep statements reasonable.
  for (let i = 0; i < events.length; i += 250) {
    await db.insert(analyticsEvents).values(events.slice(i, i + 250));
  }
}