/**
 * Server-only auth for Logeral. Use in Server Components, Route Handlers, and middleware.
 * For client components use getSession() and useAuth() from the main package.
 */

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { LogeralAuthConfig } from "./config";
import { createLogeralAuthConfig, getMiddlewareMatcher } from "./config";

const DEFAULT_BASE =
  typeof process !== "undefined" && process.env?.NEXT_PUBLIC_AUTH_BASE_URL
    ? process.env.NEXT_PUBLIC_AUTH_BASE_URL
    : "https://3001.v7ren.com";

export type User = {
  id: number;
  email: string;
  name: string;
  avatar_url: string;
  provider: string;
};

function normalize(
  u: {
    email?: string;
    name?: string;
    avatar_url?: string;
    provider?: string;
    id?: number;
  } | null
): User | null {
  if (!u?.email) return null;
  return {
    id: typeof u.id === "number" ? u.id : 0,
    email: u.email,
    name: (u.name ?? "").trim() || u.email.split("@")[0],
    avatar_url: u.avatar_url ?? "",
    provider: u.provider ?? "password",
  };
}

export type GetSessionServerOptions = {
  authBaseUrl?: string;
};

/**
 * Get current user from Logeral auth backend (GET /auth/me). Pass the Cookie header from the request.
 * Optionally pass authBaseUrl (e.g. from your config) so the backend URL is consistent with middleware.
 */
export async function getSessionServer(
  cookieHeader?: string,
  options?: GetSessionServerOptions
): Promise<User | null> {
  const base = options?.authBaseUrl ?? DEFAULT_BASE;
  const headers: HeadersInit = cookieHeader ? { Cookie: cookieHeader } : {};
  try {
    const res = await fetch(`${base}/auth/me`, {
      headers,
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      return normalize(data?.user ?? null);
    }
    if (res.status === 401) return null;
    return null;
  } catch {
    return null;
  }
}

/**
 * Create the auth middleware handler. Use with the same config as the rest of your app so
 * protected routes and sign-in redirect stay in sync.
 *
 * @example
 * // middleware.ts
 * import { createAuthMiddleware, getMiddlewareMatcher } from "logeral-auth/server";
 * import { logeralAuthConfig } from "./logeral-auth.config";
 * export const middleware = createAuthMiddleware(logeralAuthConfig);
 * export const config = { matcher: getMiddlewareMatcher(logeralAuthConfig.protectedPaths) };
 */
export function createAuthMiddleware(config: LogeralAuthConfig) {
  const {
    authBaseUrl,
    signInPath = "/",
    nextParam = "next",
    signInSearchParams = { auth: "open" },
    protectedRouteBehavior = "redirect",
  } = config;

  return async function authMiddleware(req: NextRequest) {
    // Only skip redirect when explicitly "in-place"; treat undefined/missing as "redirect"
    if (String(protectedRouteBehavior) === "in-place") {
      return NextResponse.next();
    }

    const cookieHeader = req.headers.get("cookie") ?? "";
    const user = await getSessionServer(cookieHeader, { authBaseUrl });

    if (!user) {
      const url = new URL(signInPath, req.url);
      url.searchParams.set(nextParam, req.nextUrl.pathname);
      Object.entries(signInSearchParams).forEach(([k, v]) => url.searchParams.set(k, v));
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  };
}

/** Re-export so apps can do: import { getMiddlewareMatcher } from "logeral-auth/server" */
export { getMiddlewareMatcher, createLogeralAuthConfig };
export type { LogeralAuthConfig } from "./config";
