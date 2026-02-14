# Logeral Architecture: Client-Side OAuth & Path to Clerk-Like

This doc describes how to keep **Google OAuth keys and callback URLs in the user's app** (client-side / tenant-side), with the **backend as session + user DB only**, and how that evolves into a **Clerk-style** model where each platform user has their own Logeral app and optional server-stored OAuth config.

---

## 1. Current State (Two Modes)

| Mode | Where Google keys live | Who does code exchange | Backend role |
|------|------------------------|-------------------------|--------------|
| **Self-hosted** | Backend `.env` | Backend (`/auth/oauth/google/callback`) | Full OAuth + session + user DB |
| **Platform-hosted** | User's app `.env` | User's Next.js route (`/api/auth/callback/google`) | Session + user DB + **verified-login** only |

You already support the second mode: when the user sets `googleSignInUrl: "/api/auth/google"`, their app holds `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` and optionally `LOGERAL_VERIFIED_LOGIN_SECRET`. The backend never sees the Google secret; it only verifies the signed token and sets the session.

---

## 2. Target: “Client-Side” Google Keys (User’s App, Not Backend)

**Goal:** For users of your platform, Google OAuth credentials and callback URLs live **only in the user’s project** (their repo / their env). The backend is a **proxy + user DB**: it does not need any Google keys.

### 2.1 Flow (What You Already Have)

1. User clicks “Sign in with Google” → frontend opens `your-app.com/api/auth/google?next=/profile`.
2. **User’s app** (Next.js): `GET /api/auth/google` uses **their** `GOOGLE_CLIENT_ID` and `GOOGLE_CALLBACK_URL` from **their** `.env`, redirects to Google.
3. Google redirects to **user’s** callback, e.g. `your-app.com/api/auth/callback/google?code=...&state=...`.
4. **User’s app** (Next.js): `GET /api/auth/callback/google` uses **their** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` → exchanges `code` for tokens, fetches userinfo, then:
   - Builds a signed token with **their** `LOGERAL_VERIFIED_LOGIN_SECRET` (shared with your backend for that app).
   - Redirects browser to:  
     `BACKEND/auth/verified-login?token=...&redirect_uri=...`
5. **Backend** (your platform):
   - Verifies token with the same `VERIFIED_LOGIN_SECRET` (you give this to the developer when they “register” their app).
   - Creates/updates user in **your** DB, sets session cookie.
   - Redirects to `redirect_uri` (e.g. `your-app.com/api/auth/session-callback?next=/profile`).
6. User lands on their app with session cookie set; `getSession()` / `useAuth()` hit backend `/auth/me` and get the user.

So: **Google keys and callback URLs are already “client-side” in the sense of “in the user’s app,” not in the backend.** The backend only needs:

- `VERIFIED_LOGIN_SECRET` (per app, or one shared secret you give to each dev)
- `ALLOWED_REDIRECT_ORIGINS` (or derive from `redirect_uri` allowlist)
- Session + user DB (no Google env vars required for this flow)

### 2.2 Making It the Default

- **Backend:** Treat Google env vars as **optional**. If `GOOGLE_*` are unset, disable `/auth/google` and `/auth/oauth/google/callback` (return 503 or a clear “use frontend OAuth” message). All platform-hosted users use verified-login only.
- **User’s app:** In docs and template, default to:
  - `googleSignInUrl: "/api/auth/google"`
  - `.env.example`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `LOGERAL_VERIFIED_LOGIN_SECRET`, `NEXT_PUBLIC_AUTH_BASE_URL`.
- **Security:** `LOGERAL_VERIFIED_LOGIN_SECRET` is the only shared secret between user’s app and your backend; keep it server-side in both (Next.js API routes + backend env). Never expose it to the browser.

---

## 3. Backend as “Proxy” + User DB Only

For platform-hosted users, the backend can be described as:

- **Proxy:** Receives the signed token from the user’s app, verifies it, then establishes a session and redirects back to the app. It does **not** proxy to Google; the user’s app talks to Google directly.
- **User DB:** Stores users (e.g. by email), linked auth methods, profile, and session. No OAuth credentials stored here in the “client-side keys” model.
- **Session:** Cookie or token that identifies the user on subsequent requests; `/auth/me`, `/auth/logout`, etc.

So “proxy” here means: **entry point that turns a verified OAuth result (signed token) into a session and redirect**, not “proxy Google’s OAuth endpoints.”

---

## 4. Future: Clerk-Like (Logeral Client ID + Secret, OAuth Stored Server-Side)

Later you want:

- Each **platform user** (developer/customer) has a **Logeral application** with:
  - **Publishable key** (e.g. `logeral_xxx` client ID) — safe in frontend.
  - **Secret key** — server-side only; used to authenticate the app to your backend.
- Optionally, **Google OAuth credentials** (and other providers) stored **server-side per application** (in your DB or config), so the developer can choose “manage OAuth in Logeral dashboard” instead of “bring your own keys in .env”.

### 4.1 Data Model (Conceptual)

- **Applications (tenants)**  
  - `app_id` (uuid or slug)  
  - `logeral_client_id` (publishable)  
  - `logeral_secret` (hashed or encrypted)  
  - Optional: `google_client_id`, `google_client_secret`, `google_callback_url` (encrypted at rest), etc.

- **Users** (per application)  
  - `app_id` + `email` (or `provider` + `provider_user_id`)  
  - Profile, `auth_methods`, etc.  
  So each app has its own user namespace.

- **Sessions**  
  - Tied to `app_id` + user, so a session is always in the context of one Logeral application.

### 4.2 How Requests Are Scoped

- **Option A – Cookie:** Set a cookie that encodes (or references) `app_id` + session. Backend resolves app and user from cookie.
- **Option B – Header:** Requests from the user’s server (e.g. Next.js API route) send `Authorization: Bearer <logeral_secret>` or `X-Logeral-App-Id` + `X-Logeral-Secret`; backend looks up app and uses that app’s config (and user DB).
- **Option C – Publishable key in frontend:** Frontend sends `X-Logeral-Client-Id: logeral_xxx`. Backend identifies the app; for read-only or public ops that might be enough. For token exchange or verified-login, the **user’s app** still uses the secret when calling your backend (e.g. when redirecting to `/auth/verified-login` you could pass an app identifier that’s validated with the secret on the server).

So: **client id (publishable) can be client-side; secret and Google OAuth details stay server-side** (either in the user’s .env or, in the Clerk-like model, in your DB per app).

### 4.3 Two Ways to Store Google OAuth

1. **Bring your own keys (current):**  
   Developer puts Google client id/secret/callback in **their** app’s env. Your backend never sees them. Verified-login flow; you only store `VERIFIED_LOGIN_SECRET` (and maybe `app_id`) per app.

2. **Hosted OAuth (Clerk-like):**  
   Developer configures Google (and callback URL) in **your** dashboard. You store `google_client_id`, `google_client_secret`, `google_callback_url` per `app_id` (encrypted). Then either:
   - **Backend does OAuth:** Your backend exposes `/auth/google` and `/auth/oauth/google/callback` **per app** (e.g. `/auth/:app_id/google` or app identified by cookie/header). It uses that app’s stored Google credentials and your backend’s domain for redirect (e.g. `https://auth.logeral.com/oauth/google/callback?app=xxx`), then creates session and redirects to the app’s `redirect_uri`.
   - **Or:** You still use a verified-login-style flow but the **code exchange** happens on your backend using the stored credentials (e.g. callback hits your backend with `?app=xxx&code=...`), then you redirect to the app with a signed token or set a session cookie for that app.

So “client-side” today = in the user’s app repo/env; “server-side” in the Clerk-like model = in your DB per Logeral application, with optional override of “bring your own keys” in the app.

### 4.4 Summary Table

| Aspect | Today (client-side keys) | Future (Clerk-like) |
|--------|--------------------------|----------------------|
| Logeral identity | Optional: `VERIFIED_LOGIN_SECRET` per app | **Client ID (publishable) + Secret** per app |
| Google OAuth | In **user’s** .env | Choice: **user’s** .env **or** your DB per app |
| User DB | Single (or one per backend) | **Per application** (tenant-scoped) |
| Callback URL | User’s app URL (e.g. `/api/auth/callback/google`) | Same, or your backend URL when using hosted OAuth |

---

## 5. Concrete Next Steps

1. **Document and default to “client-side” flow**  
   - README / quickstart: “Platform-hosted: put Google keys in **your** app’s .env, set `googleSignInUrl`; backend needs no Google keys.”  
   - In backend, if `google_oauth_config()` is missing, return a clear 503 for `/auth/google` and document that platform users should use the app’s OAuth + verified-login.

2. **Backend: optional Google**  
   - Keep existing self-hosted flow for backends that do have Google in .env.  
   - When Google is not configured, only enable email/password + verified-login.

3. **Prepare for multi-tenant**  
   - Introduce an `app_id` (or `tenant_id`) in the backend: from cookie, header, or from a claim in the verified-login token.  
   - Add an **applications** table: `app_id`, `logeral_client_id`, `logeral_secret_hash`, optional `verified_login_secret`, and later `google_*` columns (encrypted).  
   - Scope **users** and **sessions** by `app_id` so each app has its own users.

4. **Logeral client ID + secret**  
   - Issue a publishable key and a secret when a developer creates an “application” in your dashboard.  
   - Validate the secret (or a signed JWT) on sensitive backend routes; use `app_id` to load that app’s config (including optional server-stored Google OAuth).

5. **Optional: hosted Google OAuth**  
   - Allow saving Google client id/secret/callback per app in your DB (encrypted).  
   - Implement backend-driven Google OAuth for that app (redirect to your backend, then to Google, then back to your callback, then redirect to app with session or token).  
   - Keep “bring your own keys” as an option so developers can keep Google keys only in their app.

This keeps the current “client-side keys” design as the default and a clear path to a Clerk-like, multi-tenant, optionally server-stored OAuth model without breaking existing users.
