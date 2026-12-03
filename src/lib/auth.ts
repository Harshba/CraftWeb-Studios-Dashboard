import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "cws_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "craftweb-studios-admin-session-secret";
}

export async function sessionToken(): Promise<string> {
  return createHmac("sha256", sessionSecret()).update("cws-admin-session-v1").digest("hex");
}

export function sessionCookieHeader(token?: string): string {
  const value = token ?? "";
  return [
    `${COOKIE_NAME}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${MAX_AGE_SECONDS}`,
  ].join("; ");
}

export function clearedSessionCookieHeader(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function isAuthed(): Promise<boolean> {
  try {
    const store = await cookies();
    const value = store.get(COOKIE_NAME)?.value;
    if (!value) return false;
    const expected = await sessionToken();
    const a = Buffer.from(value);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "craftweb2026";
}

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME || "admin@craftwebstudios.in";
}

export function isAdminPasswordDefault(): boolean {
  return !process.env.ADMIN_PASSWORD;
}