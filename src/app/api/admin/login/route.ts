import {
  adminPassword,
  adminUsername,
  hasAdminAuthConfiguration,
  sessionCookieHeader,
  sessionToken,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!hasAdminAuthConfiguration()) {
    return Response.json(
      {
        ok: false,
        error: "Admin sign-in is not configured. Set the Railway auth variables and redeploy.",
      },
      { status: 503 }
    );
  }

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

  try {
    const token = await sessionToken();
    return Response.json(
      { ok: true },
      { headers: { "Set-Cookie": sessionCookieHeader(token) } }
    );
  } catch (error) {
    console.error("[admin-login] Failed to create an admin session", error);
    return Response.json(
      {
        ok: false,
        error: "Admin sign-in could not create a session. Check ADMIN_SESSION_SECRET in Railway and redeploy.",
      },
      { status: 503 }
    );
  }
}
