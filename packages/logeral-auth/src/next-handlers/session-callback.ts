/**
 * GET handler: redirect to the "next" query param (used after backend sets session).
 * Mount at /api/auth/session-callback so the app has no visible /auth/callback page.
 * When "next" is missing or "/", uses NEXT_PUBLIC_LOGERAL_DEFAULT_REDIRECT_AFTER_LOGIN if set (e.g. "/profile").
 */
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_REDIRECT = "/";

function safeNext(path: string | null): string {
  if (!path || typeof path !== "string") return DEFAULT_REDIRECT;
  const p = path.trim().split("?")[0].split("#")[0];
  if (!p.startsWith("/") || p.startsWith("//") || p.includes(":")) return DEFAULT_REDIRECT;
  return p || DEFAULT_REDIRECT;
}

export async function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next");
  let target = safeNext(next);
  // When redirect would go to "/", use app default if set (e.g. after sign-in from landing)
  if (target === "/" && typeof process !== "undefined" && process.env?.NEXT_PUBLIC_LOGERAL_DEFAULT_REDIRECT_AFTER_LOGIN) {
    const fallback = process.env.NEXT_PUBLIC_LOGERAL_DEFAULT_REDIRECT_AFTER_LOGIN.trim();
    if (fallback.startsWith("/") && !fallback.startsWith("//")) target = fallback;
  }
  // Use canonical app URL when set (e.g. NEXT_PUBLIC_APP_URL=https://v7ren.com) so redirect
  // goes to the correct origin instead of request host (e.g. localhost).
  const base =
    typeof process !== "undefined" && process.env?.NEXT_PUBLIC_APP_URL
      ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")
      : req.nextUrl.origin;
  return NextResponse.redirect(new URL(target, base + "/"));
}
