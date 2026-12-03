import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

/** CraftWeb Studios icon mark as an inline SVG favicon. */
const FAVICON_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='f' x1='1' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#22d3ee'/><stop offset='.5' stop-color='#4f7cff'/><stop offset='1' stop-color='#c026d3'/></linearGradient><linearGradient id='l' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#60a5fa'/><stop offset='1' stop-color='#22d3ee'/></linearGradient></defs><rect width='100' height='100' rx='20' fill='#0a0f22'/><rect x='7' y='7' width='86' height='86' rx='17' fill='none' stroke='url(#f)' stroke-width='5'/><g fill='none' stroke='url(#l)' stroke-width='5.5' stroke-linejoin='round' stroke-linecap='round'><rect x='35' y='30' width='30' height='23' rx='4'/><path d='M30.5 59H69.5L74 67.5H26Z'/></g></svg>`;

export const metadata: Metadata = {
  title: {
    default: "CraftWeb Studios — Admin Panel",
    template: "%s · CraftWeb Admin",
  },
  description:
    "Admin dashboard for craftwebstudios.in — view leads, inquiries, subscribers, projects and website analytics.",
  icons: {
    icon: [
      {
        url: `data:image/svg+xml,${encodeURIComponent(FAVICON_SVG)}`,
        type: "image/svg+xml",
      },
      { url: "/logo-mark.svg", type: "image/svg+xml" },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}