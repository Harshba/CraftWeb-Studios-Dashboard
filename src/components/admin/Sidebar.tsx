"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { LogoLockup } from "@/components/brand/Logo";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: LineChart },
    ],
  },
  {
    title: "Manage",
    items: [
      { href: "/admin/leads", label: "Leads & Inquiries", icon: Inbox },
      { href: "/admin/subscribers", label: "Subscribers", icon: Users },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
    ],
  },
  {
    title: "System",
    items: [{ href: "/admin/settings", label: "Settings & Integration", icon: Settings }],
  },
];

export default function Sidebar({ mode }: { mode: "mongo" | "demo" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.assign("/login");
  }

  const nav = (
    <nav className="cws-scroll flex-1 space-y-6 overflow-y-auto px-3 py-6">
      {NAV_SECTIONS.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-white/10 text-white shadow-inner"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] ${
                        active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
                      }`}
                    />
                    {item.label}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 px-5">
      <LogoLockup markSize={40} />
      <span className="ml-1 rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-400 ring-1 ring-inset ring-white/10">
        ADMIN
      </span>
    </div>
  );

  const footer = (
    <div className="border-t border-white/10 p-4">
      <div
        className={`mb-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ring-1 ring-inset ${
          mode === "mongo"
            ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20"
            : "bg-amber-500/10 text-amber-300 ring-amber-500/20"
        }`}
      >
        <Database className="h-3.5 w-3.5" />
        {mode === "mongo" ? "MongoDB — live data" : "Demo mode — sample data"}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white">
          A
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-white">Studio Admin</p>
          <p className="truncate text-[11px] text-slate-400">admin@craftwebstudios.in</p>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          title="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-slate-950 px-4 lg:hidden">
        {brand}
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10">
          {brand}
          <button
            onClick={() => setOpen(false)}
            className="mr-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}