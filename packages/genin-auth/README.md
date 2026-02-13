# genin-auth

GeninAuth client package: React components and auth helpers for Next.js apps that use the GeninAuth backend server (Clerk-style).

## Quick setup

1. **Add the package** – `npm install genin-auth` (or workspace package).
2. **Create `src/genin-auth.config.ts`** – set `authBaseUrl`, `protectedPaths`, and optionally `signInPath` (see Option A below).
3. **Create `middleware.ts`** – use `createAuthMiddleware(geninAuthConfig)` and a **static** `config.matcher` array. Next.js requires the matcher to be static at compile time; when you change `protectedPaths`, update the matcher in middleware (use `getMiddlewareMatcher(geninAuthConfig.protectedPaths)` to generate the list).
4. **Env** – set `NEXT_PUBLIC_AUTH_BASE_URL` to your auth backend. For Google OAuth, put `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` in your **backend** `.env` (you run the backend).

Protected routes are controlled only by `protectedPaths` in the config. Page components for protected routes stay the same as unprotected ones; no auth guards in `page.tsx`.

## Config (one place for URLs and protected routes)

Set auth backend URL and protected routes in one place so middleware and client stay in sync. **OAuth secrets (Google client secret, etc.) stay in your backend’s `.env` only** – the GeninAuth platform does not hold them; you run the backend and set your own keys there.

### Option A: Config file (recommended)

Create a config file and use it in middleware and (optionally) in a provider so the client uses the same values:

```ts
// src/genin-auth.config.ts (or genin-auth.config.ts at project root)
import { createGeninAuthConfig } from "genin-auth";

export const geninAuthConfig = createGeninAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/chat", "/profile", "/dashboard"],
  signInPath: "/",
  nextParam: "next",
});
```

```ts
// middleware.ts
import { createAuthMiddleware } from "genin-auth/server";
import { geninAuthConfig } from "./genin-auth.config";

export const middleware = createAuthMiddleware(geninAuthConfig);

// Next.js requires a static matcher – keep in sync with protectedPaths in genin-auth.config.ts.
// For each path use "/path" and "/path/:path*". Generate with getMiddlewareMatcher(geninAuthConfig.protectedPaths).
export const config = {
  matcher: ["/chat", "/chat/:path*", "/profile", "/profile/:path*", "/dashboard", "/dashboard/:path*"],
};
```

Protected route pages (`page.tsx`) should be the same as unprotected pages: **do not put auth guards or redirect logic in the page**. Locking is done in config (protectedPaths + middleware matcher). When you change `protectedPaths`, update the matcher array in middleware to match.

**Protected route behavior** (`protectedRouteBehavior` in config):

- **`"redirect"`** (default): Unauthenticated users are redirected to `signInPath` with the login popup open (e.g. `/?next=/test&auth=open`). When they **close the popup**, the URL is cleared to just `signInPath`, so a refresh shows the main page instead of re-opening login.
- **`"in-place"`**: Middleware does not redirect; the protected page loads and shows the login overlay there. Wrap the protected route content with `<ProtectedRouteOverlay>` in that route’s layout. After login the page refreshes; closing the overlay without logging in sends the user to `signInPath`.

Optionally wrap your app so client-side code (e.g. `getAuthBaseUrl()`) uses the same config:

```tsx
// app/layout.tsx
import { GeninAuthConfigProvider } from "genin-auth";
import { geninAuthConfig } from "@/genin-auth.config";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <GeninAuthConfigProvider config={geninAuthConfig}>
          {children}
        </GeninAuthConfigProvider>
      </body>
    </html>
  );
}
```

### Option B: Env only

- `NEXT_PUBLIC_AUTH_BASE_URL` – backend URL (e.g. `https://3001.v7ren.com`).
- `GENIN_PROTECTED_PATHS` – optional comma-separated paths (e.g. `/chat,/profile`). If not set, no routes are protected (empty list).

You can still use `createAuthMiddleware(createGeninAuthConfig({}))` in middleware so it reads from env.

## Setup

1. **Install**: `npm install genin-auth` (or in a monorepo `"genin-auth": "workspace:*"`).
2. **Next.js**: Add `transpilePackages: ["genin-auth"]` in `next.config.ts`. If Tailwind doesn’t style the package, add `node_modules/genin-auth` to your content sources.

## Usage

### Server (RSC, Route Handlers, middleware)

```ts
import { getSessionServer } from "genin-auth/server";
```

- **Server Components**: `const user = await getSessionServer(cookieHeader);` (build cookie header from `cookies()`).
- **Middleware**: Use `createAuthMiddleware(geninAuthConfig)` and `getMiddlewareMatcher(geninAuthConfig.protectedPaths)` as above.
- Optional: `getSessionServer(cookieHeader, { authBaseUrl })` to pass the same base URL as your config.

### Client (hooks and components)

```ts
import {
  useAuth,
  getSession,
  LandingLoginButton,
  UserButton,
  AuthPopup,
  ProfileView,
  type User,
} from "genin-auth";
```

- **`useAuth()`** – `{ user, isSignedIn, isLoading, error, logout, updateProfile, refetch }`.
- **`LandingLoginButton`** – Sign in (opens popup) or Profile link. Props: `initialUser`, `redirectTo`, `allowEmailPassword`. Closing the popup clears the URL to `signInPath` so refresh shows the main page.
- **`ProtectedRouteOverlay`** – For `protectedRouteBehavior: "in-place"`. Wraps protected content; shows login overlay when not signed in. Use in the layout for protected routes.
- **`UserButton`** – Avatar dropdown. Use `showApiKeys={true}` only if your backend supports `/v1/api-keys`.
- **`AuthPopup`** – Modal (email/password + Google). Control with `open` / `onOpenChange`.
- **`ProfileView`** – Default profile page content. Optional `showApiKeys` prop.

## Auth API routes (no visible /auth page)

Post-login redirect and platform-hosted Google OAuth live under `/api/auth/`. Easiest setup: from your Next.js app root run:

```bash
npx genin-auth init
```

This creates `src/app/api/auth/google/`, `src/app/api/auth/callback/google/`, and `src/app/api/auth/session-callback/` with route files that re-export the package handlers. (If your app uses `app/` at the project root instead of `src/app/`, run the command from the project root; the CLI will write into `app/api/auth/` if it finds no `src/app`.)

Manual setup: add these route files and re-export from the package:

- **`src/app/api/auth/google/route.ts`** – `export { GET } from "genin-auth/next-handlers/google";`
- **`src/app/api/auth/callback/google/route.ts`** – `export { GET } from "genin-auth/next-handlers/google-callback";`
- **`src/app/api/auth/session-callback/route.ts`** – `export { GET } from "genin-auth/next-handlers/session-callback";`

The backend should redirect after login to `{frontend_url}/api/auth/session-callback?next=...` (not `/auth/callback`). Platform-hosted callback uses the same path.

## Backend (GeninAuth server)

Your backend (you run it and set its env) must expose at least:

- `GET /auth/me`, `PATCH /auth/me`, `POST /auth/logout`
- `POST /auth/login`, `POST /auth/register`
- `GET /auth/google`, `GET /auth/oauth/google/callback` (Google OAuth)

Put **Google (and other OAuth) keys in your backend’s `.env`** (e.g. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`). GeninAuth does not store these; your deployment holds them.

Optional: `GET/POST/DELETE /v1/api-keys` for API key management. If not implemented, use `<UserButton showApiKeys={false} />`.
