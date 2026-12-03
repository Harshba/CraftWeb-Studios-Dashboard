import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Eye,
  ExternalLink,
  FolderKanban,
  Inbox,
  Mail,
  Settings2,
  Users,
} from "lucide-react";
import { getStats } from "@/lib/data";
import { isMongoMode } from "@/lib/mongo";
import { LeadTrendChart, StatusDonut } from "@/components/admin/charts";
import { LeadStatusPill, PageHeader } from "@/components/admin/ui";
import { avatarGradient, initials, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  sub,
  icon,
  iconClass,
}: {
  label: string;
  value: string | number;
  sub: ReactNode;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 text-xs font-medium text-slate-500">{sub}</div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getStats();
  const demo = !isMongoMode();

  const viewsDelta = stats.views30d - stats.viewsPrev30d;
  const viewsDeltaPct =
    stats.viewsPrev30d > 0 ? Math.round((viewsDelta / stats.viewsPrev30d) * 100) : null;
  const maxPageViews = Math.max(1, ...stats.topPages.map((p) => p.views));
  const maxSource = Math.max(1, ...stats.bySource.map((s) => s.count));

  return (
    <div className="cws-fade-up">
      <PageHeader
        title="Dashboard"
        description={
          demo
            ? "Explore your dashboard preview. Connect MongoDB to see live website data."
            : "Live overview of craftwebstudios.in — inquiries, subscribers and traffic."
        }
      >
        {demo && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
            Demo data
          </span>
        )}
        <a
          href="https://craftwebstudios.in/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
        >
          <ExternalLink className="h-4 w-4" />
          View website
        </a>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
        >
          <Inbox className="h-4 w-4" />
          Open leads
        </Link>
      </PageHeader>

      {demo && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Settings2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">You’re viewing sample data</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Connect your MongoDB database to see real website inquiries, subscribers and traffic.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:self-auto"
          >
            Configure data source
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total leads"
          value={stats.totalLeads}
          sub={
            <span className="inline-flex items-center gap-1 text-indigo-600">
              <ArrowUpRight className="h-3.5 w-3.5" />
              {stats.leadsThisWeek} received this week
            </span>
          }
          icon={<Inbox className="h-5 w-5 text-indigo-600" />}
          iconClass="bg-indigo-50"
        />
        <StatCard
          label="New leads"
          value={stats.newLeads}
          sub={<span>{stats.newLeads > 0 ? "Needs a response" : "All caught up 🎉"}</span>}
          icon={<Mail className="h-5 w-5 text-sky-600" />}
          iconClass="bg-sky-50"
        />
        <StatCard
          label="Subscribers"
          value={stats.totalSubscribers}
          sub={<span>{stats.activeSubscribers} actively subscribed</span>}
          icon={<Users className="h-5 w-5 text-emerald-600" />}
          iconClass="bg-emerald-50"
        />
        <StatCard
          label="Live projects"
          value={stats.liveProjects}
          sub={<span>{stats.totalProjects} projects in your portfolio</span>}
          icon={<FolderKanban className="h-5 w-5 text-violet-600" />}
          iconClass="bg-violet-50"
        />
        <StatCard
          label="Page views (30d)"
          value={stats.views30d.toLocaleString()}
          sub={
            viewsDeltaPct === null ? (
              <span>No data for the previous 30 days</span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 ${
                  viewsDelta >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {viewsDelta >= 0 ? (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5" />
                )}
                {Math.abs(viewsDeltaPct)}% vs previous 30 days
              </span>
            )
          }
          icon={<Eye className="h-5 w-5 text-amber-600" />}
          iconClass="bg-amber-50"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Lead trend</h2>
              <p className="text-xs text-slate-500">Inquiries received — last 30 days</p>
            </div>
          </div>
          <LeadTrendChart data={stats.trend} />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-2">
            <h2 className="text-sm font-bold text-slate-900">Leads by status</h2>
            <p className="text-xs text-slate-500">Pipeline distribution</p>
          </div>
          <StatusDonut data={stats.byStatus} total={stats.totalLeads} />
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {stats.byStatus.map((s, i) => (
              <li key={s.name} className="flex items-center gap-2 text-xs text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: ["#0ea5e9", "#f59e0b", "#10b981", "#94a3b8"][i % 4],
                  }}
                />
                <span className="font-medium">{s.name}</span>
                <span className="ml-auto font-semibold text-slate-900">{s.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Recent leads</h2>
            <Link
              href="/admin/leads"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
            >
              View all →
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {stats.recentLeads.length === 0 && (
              <li className="px-5 py-10 text-center text-sm text-slate-500">
                No leads yet — they will appear here as your website form sends them.
              </li>
            )}
            {stats.recentLeads.map((lead) => (
              <li key={lead.id} className="flex items-center gap-3 px-5 py-3.5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white ${avatarGradient(lead.name)}`}
                >
                  {initials(lead.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{lead.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {lead.service ?? lead.email}
                  </p>
                </div>
                <div className="hidden sm:block">
                  <LeadStatusPill status={lead.status} />
                </div>
                <span className="w-16 text-right text-xs text-slate-400">
                  {timeAgo(lead.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-slate-900">Top pages (30d)</h2>
            {stats.topPages.length === 0 ? (
              <p className="text-xs text-slate-500">No pageviews recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {stats.topPages.map((p) => (
                  <li key={p.path}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="truncate font-mono font-medium text-slate-700">
                        {p.path}
                      </span>
                      <span className="ml-2 shrink-0 font-semibold text-slate-900">
                        {p.views.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                        style={{ width: `${Math.max(4, (p.views / maxPageViews) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold text-slate-900">Traffic sources</h2>
            {stats.bySource.length === 0 ? (
              <p className="text-xs text-slate-500">No lead sources recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {stats.bySource.map((s) => (
                  <li key={s.source}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium capitalize text-slate-700">{s.source}</span>
                      <span className="font-semibold text-slate-900">{s.count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${Math.max(4, (s.count / maxSource) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Latest subscribers</h2>
            <ul className="space-y-2.5">
              {stats.recentSubscribers.map((s) => (
                <li key={s.id} className="flex items-center gap-2 text-xs">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      s.active ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  />
                  <span className="truncate font-medium text-slate-700">{s.email}</span>
                  <span className="ml-auto shrink-0 text-slate-400">{timeAgo(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}