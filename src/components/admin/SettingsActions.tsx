"use client";

import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";

export function ResetDemoButton() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function reset() {
    if (
      !window.confirm(
        "This will replace all current demo data with a fresh sample dataset. Continue?"
      )
    )
      return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      if (res.ok) {
        window.location.reload();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setMsg(data.error ?? "Reset failed. Please try again.");
    } catch {
      setMsg("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={() => void reset()}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="h-4 w-4" />
        )}
        Reset demo data
      </button>
      {msg && <p className="mt-2 text-xs font-medium text-rose-600">{msg}</p>}
    </div>
  );
}