import type { Metadata } from "next";
import { listSubscribers } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import SubscribersClient from "@/components/admin/SubscribersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Subscribers",
};

export default async function SubscribersPage() {
  const items = await listSubscribers();
  const active = items.filter((s) => s.active).length;

  return (
    <div className="cws-fade-up">
      <PageHeader
        title="Subscribers"
        description="Newsletter and mailing-list contacts collected from the website."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          {active} active
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          {items.length} total
        </span>
      </PageHeader>
      <SubscribersClient initial={items} />
    </div>
  );
}