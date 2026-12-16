/**
 * Google OAuth callback, for apps that use their own Google credentials. Passes the user to the
 * backend in a signed token; the backend sets the session and returns to the session-callback route.
 */
import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createLogeralAuthConfig } from "../config";
import { STATE_COOKIE } from "./google";

const TOKEN_TTL_SECONDS = 60;

type GoogleUser = { email?: string; verified_email?: boolean; name?: string; picture?: string };

function pendingSignIn(req: NextRequest): { state?: string; next?: string } {
  try {
    return JSON.parse(req.cookies.get(STATE_COOKIE)?.value ?? "{}");
  } catch {
    return {};
  }
}

async function fetchGoogleUser(params: Record<string, string>): Promise<GoogleUser> {
  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ ...params, grant_type: "authorization_code" }),
  });
  if (!token.ok) throw new Error(`Token exchange failed: ${await token.text()}`);
  const { access_token } = await token.json();
  const user = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!user.ok) throw new Error(`Userinfo failed: ${user.status}`);
  return user.json();
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, LOGERAL_VERIFIED_LOGIN_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_CALLBACK_URL || !LOGERAL_VERIFIED_LOGIN_SECRET) {
    return fail("Google sign-in is not configured", 503);
  }

  const pending = pendingSignIn(req);
  if (!pending.state || req.nextUrl.searchParams.get("state") !== pending.state) {
    return fail("Invalid state", 400);
  }
  const code = req.nextUrl.searchParams.get("code");
  if (!code) return fail("Missing code", 400);

  let user: GoogleUser;
  try {
    user = await fetchGoogleUser({
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_CALLBACK_URL,
    });
  } catch (err) {
    console.error("logeral-auth: Google sign-in failed:", err);
    return fail("Google sign-in failed", 502);
  }
  if (!user.email || !user.verified_email) return fail("Google account has no verified email", 400);

  const claims = {
    email: user.email,
    name: user.name ?? "",
    picture: user.picture ?? "",
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const signature = createHmac("sha256", LOGERAL_VERIFIED_LOGIN_SECRET).update(payload).digest("base64url");

  // The callback URL is this app's public address; req.url may be an internal one behind a proxy.
  const returnUrl = new URL("/api/auth/session-callback", GOOGLE_CALLBACK_URL);
  returnUrl.searchParams.set("next", pending.next ?? "/");

  const { authBaseUrl, publishableKey } = createLogeralAuthConfig({});
  const url = new URL("/auth/verified-login", authBaseUrl);
  url.searchParams.set("token", `${payload}.${signature}`);
  url.searchParams.set("redirect_uri", returnUrl.toString());
  if (publishableKey) url.searchParams.set("pk", publishableKey);

  const res = NextResponse.redirect(url);
  res.cookies.delete(STATE_COOKIE);
  return res;
}
