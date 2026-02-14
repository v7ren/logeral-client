/**
 * GET handler: Google OAuth callback (platform-hosted). Exchanges code for user info,
 * builds signed token, redirects to backend /auth/verified-login. Backend sets session
 * and redirects to sessionCallbackPath (e.g. /api/auth/session-callback?next=...).
 * Env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL,
 *      LOGERAL_VERIFIED_LOGIN_SECRET, NEXT_PUBLIC_AUTH_BASE_URL,
 *      NEXT_PUBLIC_APP_URL (optional). Session callback path is /api/auth/session-callback by default.
 */
import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";

function b64urlEncode(data: Buffer): string {
  return data.toString("base64url");
}

const SESSION_CALLBACK_PATH = "/api/auth/session-callback";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
  const secret =
    process.env.LOGERAL_VERIFIED_LOGIN_SECRET || process.env.VERIFIED_LOGIN_SECRET;
  const authBase = process.env.NEXT_PUBLIC_AUTH_BASE_URL;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(
    /\/$/,
    ""
  );

  if (!code || !clientId || !clientSecret || !callbackUrl || !secret || !authBase) {
    return NextResponse.json(
      {
        error:
          "Missing config. Set GOOGLE_*, LOGERAL_VERIFIED_LOGIN_SECRET, NEXT_PUBLIC_AUTH_BASE_URL in your app .env.",
      },
      { status: 503 }
    );
  }

  let next = "/";
  if (state) {
    try {
      const decoded = JSON.parse(
        Buffer.from(state, "base64url").toString()
      ) as { next?: string };
      if (decoded.next) next = decoded.next;
    } catch {
      // ignore
    }
  }

  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    return NextResponse.json(
      { error: "Token exchange failed", detail: text },
      { status: 400 }
    );
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  const accessToken = tokenData.access_token;
  if (!accessToken) {
    return NextResponse.json({ error: "No access token" }, { status: 400 });
  }

  const userRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) {
    return NextResponse.json({ error: "Userinfo failed" }, { status: 400 });
  }

  const user = (await userRes.json()) as {
    email?: string;
    name?: string;
    picture?: string;
  };
  const email = (user.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "No email from Google" }, { status: 400 });
  }

  const payload = {
    email,
    name: (user.name || "").trim() || email.split("@")[0],
    picture: (user.picture || "").trim(),
    exp: Math.floor(Date.now() / 1000) + 5 * 60,
  };
  const payloadB64 = b64urlEncode(
    Buffer.from(JSON.stringify(payload), "utf8")
  );
  const sig = createHmac("sha256", secret).update(payloadB64).digest();
  const token = `${payloadB64}.${b64urlEncode(sig)}`;

  const redirectUri = `${appUrl}${SESSION_CALLBACK_PATH}?next=${encodeURIComponent(next)}`;
  let platformUrl = `${authBase}/auth/verified-login?token=${encodeURIComponent(token)}&redirect_uri=${encodeURIComponent(redirectUri)}`;
  const pk = process.env.LOGERAL_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY;
  if (pk && pk.startsWith("pk_")) {
    platformUrl += `&pk=${encodeURIComponent(pk)}`;
  }

  return NextResponse.redirect(platformUrl);
}
