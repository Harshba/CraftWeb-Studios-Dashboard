"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { Lead, LeadStatus } from "@/lib/types";
import { LEAD_STATUSES, STATUS_LABEL } from "@/lib/types";
import { LeadStatusPill, EmptyState } from "./ui";
import { avatarGradient, formatDateTime, initials, timeAgo } from "@/lib/utils";

const PAGE_SIZE = 8;

type InitialData = {
  items: Lead[];
  total: number;
  counts: Record<LeadStatus, number>;
};

export default function LeadsTable({ initial }: { initial: InitialData }) {
  const [data, setData] = useState<InitialData>(initial);
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Lead | null>(null);

  async function refresh() {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        status,
        search: debounced,
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      const res = await fetch(`/api/admin/leads?${qs}`);
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // Refetch when filters change
  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, debounced, page]);

  // Close modal on Escape
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  async function changeStatus(id: string, next: LeadStatus) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: next }),
      });
      if (res.ok) {
        setSelected((cur) => (cur && cur.id === id ? { ...cur, status: next } : cur));
        await refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this lead? This action cannot be undone.")) return;
    const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSelected((cur) => (cur && cur.id === id ? null : cur));
      await refresh();
    }
  }

  async function exportCsv() {
    const qs = new URLSearchParams({
      status,
      search: debounced,
      page: "1",
      pageSize: "1000",
    });
    const res = await fetch(`/api/admin/leads?${qs}`);
    if (!res.ok) return;
    const result = (await res.json()) as { items: Lead[] };
    const header = ["Name", "Email", "Phone", "Service", "Budget", "Source", "Status", "Message", "Received"];
    const rows = result.items.map((l) => [
      l.name, l.email, l.phone ?? "", l.service ?? "", l.budget ?? "",
      l.source, STATUS_LABEL[l.status], l.message, formatDateTime(l.createdAt),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "craftweb-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const rangeStart = data.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, data.total);
  const totalCount =
    data.counts.new + data.counts.contacted + data.counts.converted + data.counts.closed;

  const tabs: { key: string; label: string; count: number }[] = [
    { key: "all", label: "All", count: totalCount },
    ...LEAD_STATUSES.map((s) => ({ key: s, label: STATUS_LABEL[s], count: data.counts[s] })),
  ];

  return (
    <div>
      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="cws-scroll flex gap-1.5 overflow-x-auto rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setStatus(tab.key);
                setPage(1);
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                status === tab.key
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  status === tab.key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, message…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            title="Export current view as CSV"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className={`transition ${loading ? "opacity-50" : "opacity-100"}`}>
          {data.items.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title={debounced || status !== "all" ? "No leads match your filters" : "No leads yet"}
              description={
                debounced || status !== "all"
                  ? "Try a different search term or status filter."
                  : "As soon as someone submits the contact form on craftwebstudios.in, their inquiry will appear here."
              }
            />
          ) : (
            <div className="cws-scroll overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3.5">Lead</th>
                    <th className="px-4 py-3.5">Service</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">Budget</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">Source</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Received</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((lead) => (
                    <tr
                      key={lead.id}
                      onClick={() => setSelected(lead)}
                      className="cursor-pointer transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white ${avatarGradient(lead.name)}`}
                          >
                            {initials(lead.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{lead.name}</p>
                            <p className="truncate text-xs text-slate-500">{lead.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {lead.service ?? <span className="text-slate-300">—</span>}
                      </td>
                      <td className="hidden px-4 py-3.5 text-slate-600 lg:table-cell">
                        {lead.budget ?? <span className="text-slate-300">—</span>}
                      </td>
                      <td className="hidden px-4 py-3.5 md:table-cell">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-600">
                          {lead.source}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <LeadStatusPill status={lead.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {timeAgo(lead.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            void remove(lead.id);
                          }}
                          disabled={busyId === lead.id}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete lead"
                        >
                          {busyId === lead.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {data.total > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5">
            <p className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{rangeStart}–{rangeEnd}</span> of{" "}
              <span className="font-semibold text-slate-700">{data.total}</span> leads
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 text-xs font-semibold text-slate-600">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="cws-fade-up max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl cws-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-5">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white ${avatarGradient(selected.name)}`}
                >
                  {initials(selected.name)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selected.name}</h3>
                  <p className="text-xs text-slate-500">{formatDateTime(selected.createdAt)}</p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`mailto:${selected.email}`}
                  className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200/70 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">{selected.email}</span>
                </a>
                {selected.phone ? (
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-200/70">
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    <a href={`tel:${selected.phone}`} className="truncate hover:underline">
                      {selected.phone}
                    </a>
                    <a
                      href={`https://wa.me/${selected.phone.replace(/[^\d]/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto shrink-0 rounded-md bg-emerald-100 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-200"
                    >
                      WhatsApp
                    </a>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-sm text-slate-400 ring-1 ring-inset ring-slate-200/70">
                    <Phone className="h-4 w-4" /> No phone provided
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 px-2 py-3 ring-1 ring-inset ring-slate-200/70">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Service</p>
                  <p className="mt-1 text-xs font-semibold text-slate-800">{selected.service ?? "—"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 px-2 py-3 ring-1 ring-inset ring-slate-200/70">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Budget</p>
                  <p className="mt-1 text-xs font-semibold text-slate-800">{selected.budget ?? "—"}</p>
                </div>
                <div className="rounded-xl bg-slate-50 px-2 py-3 ring-1 ring-inset ring-slate-200/70">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Source</p>
                  <p className="mt-1 text-xs font-semibold capitalize text-slate-800">{selected.source}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <MessageSquare className="h-3.5 w-3.5" /> Message
                </p>
                <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 ring-1 ring-inset ring-slate-200/70">
                  {selected.message || <span className="text-slate-400">No message provided.</span>}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Move to status
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {LEAD_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => void changeStatus(selected.id, s)}
                      disabled={busyId === selected.id || selected.status === s}
                      className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                        selected.status === s
                          ? "bg-slate-900 text-white shadow"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      } disabled:cursor-default`}
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 p-5">
              <button
                onClick={() => void remove(selected.id)}
                disabled={busyId === selected.id}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" /> Delete lead
              </button>
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}