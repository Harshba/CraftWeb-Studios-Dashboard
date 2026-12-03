import type { Metadata } from "next";
import { listLeads } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import LeadsTable from "@/components/admin/LeadsTable";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leads & Inquiries",
};

export default async function LeadsPage() {
  const data = await listLeads({ page: 1, pageSize: 8 });

  return (
    <div className="cws-fade-up">
      <PageHeader
        title="Leads & Inquiries"
        description="Every contact request submitted from the craftwebstudios.in website."
      />
      <LeadsTable
        initial={{ items: data.items, total: data.total, counts: data.counts }}
      />
    </div>
  );
}