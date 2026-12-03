import type { Metadata } from "next";
import {
  Database,
  Globe,
  KeyRound,
  ShieldCheck,
  Workflow,
  Zap,
} from "lucide-react";
import { isAdminPasswordDefault } from "@/lib/auth";
import { isMemoryDemoMode, isMongoMode, mongoConnectionInfo } from "@/lib/mongo";
import { CopyButton, PageHeader } from "@/components/admin/ui";
import { ResetDemoButton } from "@/components/admin/SettingsActions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Settings & Integration",
};

// Set NEXT_PUBLIC_ADMIN_URL to the deployed admin origin. Local development
// works with the default; never point the public site at an unconfigured host.
const DOMAIN = (process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3000").replace(/\/$/, "");

const FORM_SNIPPET = `<!-- Point the craftwebstudios.in contact form at this endpoint -->
<form action="${DOMAIN}/api/contact" method="POST">
  <input name="name"    placeholder="Your name"  required />
  <input name="email"   type="email" placeholder="Email" required />
  <input name="phone"   placeholder="Phone (optional)" />
  <input name="service" placeholder="Service needed" />
  <input name="budget"  placeholder="Budget (optional)" />
  <textarea name="message" placeholder="Project details"></textarea>
  <input type="hidden" name="source" value="website" />
  <button type="submit">Send inquiry</button>
</form>`;

const FETCH_SNIPPET = `// Or submit with fetch() from your existing form handler:
fetch("${DOMAIN}/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "+91 98765 43210",
    service: "E-Commerce Store",
    budget: "\u20B925k \u2013 \u20B950k",
    message: "I need an online store for my business…",
    source: "website",
  }),
}).then((r) => r.json()).then(console.log);`;

const TRACK_SNIPPET = `<!-- Add to the <head> of every page on craftwebstudios.in
     to record pageviews in the Analytics section -->
<script src="${DOMAIN}/track.js" defer></script>`;

const MONGO_SNIPPET = `# Set these environment variables on the server hosting this admin panel:

MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/craftweb

# Optional — override collection names (defaults shown):
MONGODB_LEADS_COLLECTION=leads
MONGODB_SUBSCRIBERS_COLLECTION=subscribers
MONGODB_PROJECTS_COLLECTION=projects
MONGODB_ANALYTICS_COLLECTION=analytics

# Admin access:
ADMIN_USERNAME=<your-admin-username>
ADMIN_PASSWORD=<your-strong-password>
ADMIN_SESSION_SECRET=<random-long-string>`;

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="relative">
      <pre className="cws-scroll overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
      <div className="absolute right-2.5 top-2.5">
        <CopyButton text={code} />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const mongo = isMongoMode();
  const info = mongoConnectionInfo();
  const defaultPassword = isAdminPasswordDefault();

  return (
    <div className="cws-fade-up max-w-4xl">
      <PageHeader
        title="Settings & Integration"
        description="Connect the dashboard to your website and database. Set NEXT_PUBLIC_ADMIN_URL to this panel’s deployed URL before using the snippets on the live website."
      />

      <div className="space-y-4">
        {/* Data source */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Database className="h-4 w-4 text-slate-400" /> Data source
          </h2>
          {mongo ? (
            <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-600/20">
              <Zap className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="text-sm">
                <p className="font-semibold text-emerald-800">Connected to MongoDB</p>
                <p className="mt-1 text-emerald-700">
                  Reading live data from cluster{" "}
                  <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold">
                    {info?.host}
                  </code>{" "}
                  · database{" "}
                  <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold">
                    {info?.dbName}
                  </code>
                  . Collections: leads, subscribers, projects, analytics.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 ring-1 ring-inset ring-amber-600/20">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div className="text-sm">
                <p className="font-semibold text-amber-800">
                  Demo mode — {isMemoryDemoMode() ? "in-memory" : "PostgreSQL"} sample data
                </p>
                <p className="mt-1 text-amber-700">
                  The dashboard is currently showing a realistic sample dataset so you can explore
                  every feature
                  {isMemoryDemoMode() ? " (preview changes are temporary and reset on restart)" : ""}.
                  {" "}To use your real MongoDB data, set the{" "}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">
                    MONGODB_URI
                  </code>{" "}
                  environment variable on the server and restart — the dashboard will switch to
                  your live collections automatically.
                </p>
              </div>
            </div>
          )}

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-slate-500">
              Expected MongoDB setup
            </p>
            <CodeBlock code={MONGO_SNIPPET} />
          </div>
        </section>

        {/* How data flows */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Workflow className="h-4 w-4 text-slate-400" /> How data flows in
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                icon: <Globe className="h-4 w-4" />,
                title: "1 · Website",
                text: "Visitors submit the contact form on craftwebstudios.in and browse pages.",
              },
              {
                icon: <Zap className="h-4 w-4" />,
                title: "2 · API endpoints",
                text: "Form posts to /api/contact; the track.js beacon reports pageviews to /api/track.",
              },
              {
                icon: <Database className="h-4 w-4" />,
                title: "3 · Database",
                text: "Website submissions are stored in MongoDB. The dashboard reads them directly; GET /api/admin/dashboard also returns a protected summary for signed-in admins.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200/70"
              >
                <div className="mb-2 flex items-center gap-2 text-indigo-600">
                  {step.icon}
                  <p className="text-xs font-bold text-slate-800">{step.title}</p>
                </div>
                <p className="text-xs leading-relaxed text-slate-500">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">
                A · Contact form → leads (HTML form)
              </p>
              <CodeBlock code={FORM_SNIPPET} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">
                B · Contact form → leads (fetch / AJAX)
              </p>
              <CodeBlock code={FETCH_SNIPPET} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500">
                C · Pageview tracking script
              </p>
              <CodeBlock code={TRACK_SNIPPET} />
            </div>
          </div>
        </section>

        {/* Security */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-slate-400" /> Security
          </h2>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              {defaultPassword ? (
                <span>
                  The admin password is currently the{" "}
                  <strong className="text-rose-600">default</strong> value. Set the{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
                    ADMIN_USERNAME
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
                    ADMIN_PASSWORD
                  </code>{" "}
                  environment variables before sharing this dashboard, and choose a strong password.
                </span>
              ) : (
                <span>
                  Admin username and password are configured via the{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
                    ADMIN_USERNAME
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
                    ADMIN_PASSWORD
                  </code>{" "}
                  environment variable. Sessions last 7 days.
                </span>
              )}
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>
                Session cookies are HttpOnly and SameSite=Lax. Set{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">
                  ADMIN_SESSION_SECRET
                </code>{" "}
                to a long random string in production.
              </span>
            </li>
          </ul>
        </section>

        {/* Brand assets */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="mb-1 text-sm font-bold text-slate-900">Brand assets</h2>
          <p className="mb-4 text-xs text-slate-500">
            The CraftWeb Studios logo used across this dashboard, ready to reuse on the website.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="/logo.svg"
              download
              className="group flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-inset ring-slate-200/70 transition hover:ring-indigo-300"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="CraftWeb Studios logo" className="h-16 w-16 rounded-lg" />
              <div className="text-xs">
                <p className="font-bold text-slate-800 group-hover:text-indigo-700">
                  logo.svg
                </p>
                <p className="text-slate-500">Full lockup · 600×640</p>
              </div>
            </a>
            <a
              href="/logo-mark.svg"
              download
              className="group flex items-center gap-3 rounded-xl bg-slate-950 p-3 ring-1 ring-inset ring-slate-700 transition hover:ring-cyan-400/60"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.svg" alt="CraftWeb Studios icon" className="h-16 w-16" />
              <div className="text-xs">
                <p className="font-bold text-white group-hover:text-cyan-300">logo-mark.svg</p>
                <p className="text-slate-400">Icon only · transparent</p>
              </div>
            </a>
          </div>
        </section>

        {/* Danger zone (demo only) */}
        {!mongo && (
          <section className="rounded-2xl border border-rose-200/70 bg-white p-6 shadow-sm">
            <h2 className="mb-1 text-sm font-bold text-slate-900">Demo data</h2>
            <p className="mb-4 text-xs text-slate-500">
              Regenerate the sample dataset (clears current demo leads, subscribers, projects and
              analytics, then re-seeds). This never affects real MongoDB data.
            </p>
            <ResetDemoButton />
          </section>
        )}
      </div>
    </div>
  );
}
