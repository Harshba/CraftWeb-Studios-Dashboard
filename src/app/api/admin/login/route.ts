import { adminPassword, adminUsername, sessionCookieHeader, sessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { username?: unknown; password?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (
    !username ||
    username.length > 200 ||
    username !== adminUsername() ||
    !password ||
    password.length > 200 ||
    password !== adminPassword()
  ) {
    return Response.json(
      { ok: false, error: "Incorrect username or password. Please try again." },
      { status: 401 }
    );
  }

  const token = await sessionToken();
  return Response.json({ ok: true }, {
    headers: { "Set-Cookie": sessionCookieHeader(token) },
  });
}