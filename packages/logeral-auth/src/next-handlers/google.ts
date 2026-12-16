/**
 * Start Google sign-in. With GOOGLE_CLIENT_ID and GOOGLE_CALLBACK_URL set, this app runs the OAuth flow.
 * Without them the backend runs it, with the credentials stored for your application.
 */
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createLogeralAuthConfig } from "../config";
import { safeNext } from "../safe-next";

export const STATE_COOKIE = "logeral_oauth_state";

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL;

  if (!clientId || !callbackUrl) {
    const { authBaseUrl, publishableKey } = createLogeralAuthConfig({});
    const url = new URL("/auth/google", authBaseUrl);
    url.searchParams.set("next", next);
    if (publishableKey) url.searchParams.set("pk", publishableKey);
    return NextResponse.redirect(url);
  }

  const state = randomBytes(32).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();

  const res = NextResponse.redirect(url);
  // Ties the callback to the browser that started the sign-in.
  res.cookies.set(STATE_COOKIE, JSON.stringify({ state, next }), {
    httpOnly: true,
    sameSite: "lax",
    secure: callbackUrl.startsWith("https:"),
    path: "/",
    maxAge: 600,
  });
  return res;
}
