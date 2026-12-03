"use client";

import { useState } from "react";
import { ExternalLink, FolderKanban, Loader2, Plus, Trash2, X } from "lucide-react";
import type { Project, ProjectStatus } from "@/lib/types";
import { PROJECT_STATUSES } from "@/lib/types";
import { EmptyState, ProjectStatusPill } from "./ui";
import { formatDate } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  "E-Commerce": "bg-violet-50 text-violet-700 ring-violet-600/20",
  Corporate: "bg-sky-50 text-sky-700 ring-sky-600/20",
  Portfolio: "bg-rose-50 text-rose-700 ring-rose-600/20",
  "Landing Page": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Education: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Redesign: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/20",
};

export default function ProjectsClient({ initial }: { initial: Project[] }) {
  const [items, setItems] = useState<Project[]>(initial);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    client: "",
    category: "Website",
    url: "",
    description: "",
  });

  async function refresh() {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items);
    }
  }

  async function changeStatus(id: string, status: ProjectStatus) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setItems((cur) => cur.map((p) => (p.id === id ? { ...p, status } : p)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this project?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) setItems((cur) => cur.filter((p) => p.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowAdd(false);
        setForm({ title: "", client: "", category: "Website", url: "", description: "" });
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100";

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
        >
          <Plus className="h-4 w-4" /> New project
        </button>
      </div>

      {items.length === 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <EmptyState
            icon={<FolderKanban className="h-6 w-6" />}
            title="No projects yet"
            description="Add your portfolio projects to keep track of client work."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                    CATEGORY_COLORS[p.category] ?? "bg-slate-100 text-slate-600 ring-slate-500/20"
                  }`}
                >
                  {p.category}
                </span>
                <ProjectStatusPill status={p.status} />
              </div>
              <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
              {p.client && <p className="mt-0.5 text-xs font-medium text-slate-500">{p.client}</p>}
              <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                {p.description || "No description."}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-[11px] text-slate-400">{formatDate(p.createdAt)}</span>
                <div className="flex items-center gap-1.5">
                  {p.url && (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                      title="Open project"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <select
                    value={p.status}
                    onChange={(e) => void changeStatus(p.id, e.target.value as ProjectStatus)}
                    disabled={busyId === p.id}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 outline-none focus:border-indigo-400"
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => void remove(p.id)}
                    disabled={busyId === p.id}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Delete project"
                  >
                    {busyId === p.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add project modal */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowAdd(false)}
        >
          <form
            onSubmit={createProject}
            onClick={(e) => e.stopPropagation()}
            className="cws-fade-up w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">New project</h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Acme Corp — Corporate Website"
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Client
                  </label>
                  <input
                    value={form.client}
                    onChange={(e) => setForm({ ...form, client: e.target.value })}
                    placeholder="Client name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  >
                    {["Website", "E-Commerce", "Corporate", "Portfolio", "Landing Page", "Education", "Redesign"].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">URL</label>
                <input
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://…"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  placeholder="Short summary of the work…"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !form.title.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Create project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}