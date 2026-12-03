"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, Plus, Search, Trash2, UserPlus, Users } from "lucide-react";
import type { Subscriber } from "@/lib/types";
import { EmptyState } from "./ui";
import { formatDate } from "@/lib/utils";

export default function SubscribersClient({ initial }: { initial: Subscriber[] }) {
  const [items, setItems] = useState<Subscriber[]>(initial);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  async function refresh(q = debounced) {
    const res = await fetch(`/api/admin/subscribers?search=${encodeURIComponent(q)}`);
    if (res.ok) {
      const data = await res.json();
      setItems(data.items);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  async function addSubscriber(e: React.FormEvent) {
    e.preventDefault();
    if (!newEmail.trim() || adding) return;
    setAdding(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setNewEmail("");
        setMessage({ type: "ok", text: "Subscriber added." });
        await refresh("");
        setSearch("");
      } else {
        setMessage({ type: "err", text: data.error ?? "Could not add subscriber." });
      }
    } finally {
      setAdding(false);
      setTimeout(() => setMessage(null), 3500);
    }
  }

  async function toggleActive(item: Subscriber) {
    setBusyId(item.id);
    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, active: !item.active }),
      });
      if (res.ok) {
        setItems((cur) =>
          cur.map((s) => (s.id === item.id ? { ...s, active: !s.active } : s))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this subscriber?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/subscribers?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) setItems((cur) => cur.filter((s) => s.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  const activeCount = items.filter((s) => s.active).length;

  return (
    <div>
      {/* Add + search toolbar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={addSubscriber} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <UserPlus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Add subscriber by email…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <button
            type="submit"
            disabled={adding || !newEmail.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:opacity-50"
          >
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add
          </button>
        </form>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscribers…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
          />
        </div>
      </div>

      {message && (
        <div
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-medium ring-1 ring-inset ${
            message.type === "ok"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
              : "bg-rose-50 text-rose-700 ring-rose-600/20"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {items.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No subscribers found"
            description="Newsletter subscribers from the website will appear here."
          />
        ) : (
          <div className="cws-scroll overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3.5">Email</th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((s) => (
                  <tr key={s.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                          <Mail className="h-4 w-4 text-slate-500" />
                        </div>
                        <span className="font-medium text-slate-800">{s.email}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-slate-500 sm:table-cell">
                      {formatDate(s.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => void toggleActive(s)}
                        disabled={busyId === s.id}
                        className="group flex items-center gap-2"
                        title={s.active ? "Deactivate" : "Activate"}
                      >
                        <span
                          className={`relative inline-flex h-5.5 w-10 items-center rounded-full transition ${
                            s.active ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                          style={{ height: "22px" }}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                              s.active ? "translate-x-5" : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            s.active ? "text-emerald-600" : "text-slate-400"
                          }`}
                        >
                          {s.active ? "Active" : "Inactive"}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => void remove(s.id)}
                        disabled={busyId === s.id}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        title="Remove subscriber"
                      >
                        {busyId === s.id ? (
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
        {items.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{items.length}</span> subscribers ·{" "}
            <span className="font-semibold text-emerald-600">{activeCount}</span> active
          </div>
        )}
      </div>
    </div>
  );
}