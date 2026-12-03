import type { Metadata } from "next";
import { listProjects } from "@/lib/data";
import { PageHeader } from "@/components/admin/ui";
import ProjectsClient from "@/components/admin/ProjectsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
};

export default async function ProjectsPage() {
  const items = await listProjects();
  const live = items.filter((p) => p.status === "live").length;

  return (
    <div className="cws-fade-up">
      <PageHeader
        title="Projects"
        description="Portfolio and client work tracked for craftwebstudios.in."
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          {live} live
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          {items.length} total
        </span>
      </PageHeader>
      <ProjectsClient initial={items} />
    </div>
  );
}