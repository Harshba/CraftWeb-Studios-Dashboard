"use client";

import { useEffect, useState } from "react";
import { Activity, Globe2, Loader2 } from "lucide-react";
import { ViewsChart } from "./charts";
import { normalizeReferrer, timeAgo } from "@/lib/utils";

type Summary = {
  days: number;
  totalViews: number;
  daily: { label: string; views: number }[];
  topPages: { path: string; views: number }[];
  referrers: { referrer: string; views: number }[];
  recent: { id: string; path: string; referrer: string | null; createdAt: string }[];
};

const RANGES = [7, 14, 30];

export default function AnalyticsClient({ initial }: { initial: Summary }) {
  const [data, setData] = useState<Summary>(initial);
  const [days, setDays] = useState(initial.days);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (days === initial.days) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/analytics?days=${days}`);
        if (res.ok && !cancelled) setData(await res.json());
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const avg = data.days > 0 ? Math.round(data.totalViews / data.days) : 0;
  const maxPage = Math.max(1, ...data.topPages.map((p) => p.views));
  const maxRef = Math.max(1, ...data.referrers.map((r) => r.views));

  return (
    <div className="space-y-4">
      {/* Range switcher */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setDays(r)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                days === r ? "bg-slate-900 text-white shadow" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {r} days
            </button>
          ))}
        </div>
        {loading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total page views</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {data.totalViews.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">last {data.days} days</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Daily average</p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{avg.toLocaleString()}</p>
          <p className="mt-1 text-xs text-slate-400">views per day</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Most visited page</p>
          <p className="mt-1.5 truncate font-mono text-lg font-bold text-slate-900">
            {data.topPages[0]?.path ?? "—"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {data.topPages[0]?.views.toLocaleString() ?? 0} views
          </p>
        </div>
      </div>

      {/* Views chart */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-bold text-slate-900">Page views</h2>
        <ViewsChart data={data.daily} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Top pages */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Globe2 className="h-4 w-4 text-slate-400" /> Top pages
          </h2>
          <ul className="space-y-3.5">
            {data.topPages.map((p) => (
              <li key={p.path}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="truncate font-mono font-medium text-slate-700">{p.path}</span>
                  <span className="ml-2 shrink-0 font-semibold text-slate-900">
                    {p.views.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    style={{ width: `${Math.max(3, (p.views / maxPage) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
            {data.topPages.length === 0 && (
              <li className="py-6 text-center text-sm text-slate-400">No data in this range.</li>
            )}
          </ul>
        </div>

        {/* Referrers */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-900">Traffic sources</h2>
          <ul className="space-y-3">
            {data.referrers.map((r) => (
              <li key={r.referrer}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="truncate font-medium text-slate-700">{r.referrer}</span>
                  <span className="ml-2 shrink-0 font-semibold text-slate-900">
                    {r.views.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${Math.max(3, (r.views / maxRef) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
            {data.referrers.length === 0 && (
              <li className="py-6 text-center text-sm text-slate-400">No data in this range.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Recent events */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Activity className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-900">Recent activity</h2>
        </div>
        <div className="cws-scroll overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Page</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3 text-right">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recent.map((e) => (
                <tr key={e.id} className="transition hover:bg-slate-50/80">
                  <td className="px-5 py-3 font-mono text-xs text-slate-700">{e.path}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {normalizeReferrer(e.referrer)}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-400">
                    {timeAgo(e.createdAt)}
                  </td>
                </tr>
              ))}
              {data.recent.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-sm text-slate-400">
                    No pageviews recorded yet — add the tracking script to your website.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}