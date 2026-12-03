import type { Metadata } from "next";
import { getAnalytics } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import AnalyticsClient from "@/components/admin/AnalyticsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Analytics",
};

export default async function AnalyticsPage() {
  const summary = await getAnalytics(14);

  return (
    <div className="cws-fade-up">
      <PageHeader
        title="Analytics"
        description="Pageviews and traffic for craftwebstudios.in, collected via the /track.js beacon."
      />
      <AnalyticsClient initial={summary} />
    </div>
  );
}