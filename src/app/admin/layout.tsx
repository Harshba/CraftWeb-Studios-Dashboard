import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import { isMongoMode } from "@/lib/mongo";
import Sidebar from "@/components/admin/Sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAuthed())) redirect("/login");
  const mode = isMongoMode() ? "mongo" : "demo";

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar mode={mode} />
      <div className="pt-14 lg:pl-64 lg:pt-0">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}