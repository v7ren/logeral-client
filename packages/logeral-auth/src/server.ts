/** For Server Components, route handlers and middleware. */
import { NextResponse, type NextRequest } from "next/server";
import { createLogeralAuthConfig, getAuthBaseUrl, type LogeralAuthConfig } from "./config";
import { parseUser, type User } from "./user";

export { createLogeralAuthConfig };
export type { LogeralAuthConfig, User };

/** User of the session in this Cookie header, or null when signed out or when the backend is unreachable. */
export async function getSessionServer(
  cookieHeader: string,
  { authBaseUrl = getAuthBaseUrl() }: { authBaseUrl?: string } = {}
): Promise<User | null> {
  try {
    const res = await fetch(`${authBaseUrl}/auth/me`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
    return res.ok ? parseUser(await res.json()) : null;
  } catch (err) {
    console.error("logeral-auth: session check failed:", err);
    return null;
  }
}

/** Middleware that sends signed-out users to signInPath. Which paths it covers is set by your matcher. */
export function createAuthMiddleware(config: LogeralAuthConfig) {
  const { authBaseUrl, signInPath = "/", nextParam = "next", signInSearchParams = { auth: "open" } } = config;

  return async function authMiddleware(req: NextRequest) {
    if (config.protectedRouteBehavior === "in-place") return NextResponse.next();
    if (await getSessionServer(req.headers.get("cookie") ?? "", { authBaseUrl })) return NextResponse.next();

    const url = new URL(signInPath, req.url);
    url.searchParams.set(nextParam, req.nextUrl.pathname + req.nextUrl.search);
    for (const [key, value] of Object.entries(signInSearchParams)) url.searchParams.set(key, value);
    return NextResponse.redirect(url);
  };
}
