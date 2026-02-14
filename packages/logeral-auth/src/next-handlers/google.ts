/**
 * GET handler: start Google OAuth.
 * - If GOOGLE_CLIENT_ID and GOOGLE_CALLBACK_URL are set (BYOK): redirects to Google; callback is /api/auth/callback/google.
 * - If not set (hosted): redirects to authBaseUrl/auth/google so the backend uses the app's stored keys.
 */
import { NextRequest, NextResponse } from "next/server";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
  const authBase =
    (process.env.NEXT_PUBLIC_AUTH_BASE_URL || "").replace(/\/$/, "") ||
    "https://3001.v7ren.com";
  const pk =
    process.env.LOGERAL_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY ||
    "";

  const next = req.nextUrl.searchParams.get("next") || "/";

  if (!clientId || !callbackUrl) {
    // Hosted mode: backend holds Google keys; redirect to backend OAuth start
    const url = new URL("/auth/google", authBase);
    url.searchParams.set("next", next);
    if (pk && pk.startsWith("pk_")) {
      url.searchParams.set("pk", pk);
    }
    return NextResponse.redirect(url.toString());
  }

  // BYOK: app's own keys – redirect to Google
  const state = Buffer.from(JSON.stringify({ next })).toString("base64url");
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "offline",
    prompt: "select_account",
  });

  return NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
}
