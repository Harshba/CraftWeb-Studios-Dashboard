import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  adminUsername,
  hasAdminAuthConfiguration,
  isAdminPasswordDefault,
  isAuthed,
} from "@/lib/auth";
import LoginForm from "@/components/LoginForm";
import { LogoMark } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage() {
  if (await isAuthed()) redirect("/admin");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-slate-950 p-2 sm:p-8">
      {/* Ambient gradient glows */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-indigo-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl shadow-indigo-950/40 cws-fade-up md:grid-cols-2">
        <section className="relative flex min-h-0 flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-[#101632] to-indigo-950 px-6 py-6 text-center sm:px-10 md:min-h-[600px] md:px-12 md:py-10">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="relative">
            <LogoMark size={64} className="mx-auto drop-shadow-[0_0_35px_rgba(56,189,248,0.25)] sm:h-24 sm:w-24" />
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:mt-4 sm:text-4xl">
              Craft<span className="bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-300 bg-clip-text text-transparent">Web</span>
            </h1>
            <p className="mt-1 text-xs font-bold tracking-[0.4em] text-slate-300">STUDIOS</p>
            <p className="mx-auto mt-5 hidden max-w-xs text-sm leading-relaxed text-slate-300 sm:block">
              Custom high-converting websites, managed in one place.
            </p>
          </div>
          <p className="relative mt-7 hidden text-xs font-medium text-slate-500 sm:block">
            Admin workspace · craftwebstudios.in
          </p>
        </section>

        <section className="flex items-center px-6 py-6 sm:px-10 sm:py-10 md:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-5 sm:mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                Secure sign in
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Welcome back
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Sign in to view leads, subscribers and site analytics.
              </p>
            </div>
            {hasAdminAuthConfiguration() ? (
              <LoginForm
                showHint={isAdminPasswordDefault()}
                defaultUsername={adminUsername()}
              />
            ) : (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-relaxed text-amber-900"
              >
                <p className="font-semibold">Admin sign-in needs configuration.</p>
                <p className="mt-1">
                  In Railway, open this service&apos;s <strong>Variables</strong> tab and set
                  {" "}<code className="font-semibold">ADMIN_USERNAME</code>,{" "}
                  <code className="font-semibold">ADMIN_PASSWORD</code>, and{" "}
                  <code className="font-semibold">ADMIN_SESSION_SECRET</code>. Then redeploy
                  the service.
                </p>
              </div>
            )}
            <p className="mt-6 text-center text-xs text-slate-400">
              Protected area — authorized team members only.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
