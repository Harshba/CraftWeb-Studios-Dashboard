import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "cws_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function sessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET must be configured in production");
  }
  return "craftweb-studios-admin-session-secret";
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
    ...(process.env.NODE_ENV === "production" ? ["Secure"] : []),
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
  const password = process.env.ADMIN_PASSWORD;
  if (password) return password;
  return process.env.NODE_ENV === "production" ? "" : "craftweb2026";
}

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME ||
    (process.env.NODE_ENV === "production" ? "" : "admin@craftwebstudios.in");
}

export function isAdminPasswordDefault(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;
}

export function hasAdminAuthConfiguration(): boolean {
  const configured = Boolean(
    process.env.ADMIN_USERNAME?.trim() &&
      process.env.ADMIN_PASSWORD?.trim() &&
      process.env.ADMIN_SESSION_SECRET?.trim()
  );
  return configured || process.env.NODE_ENV !== "production";
}
