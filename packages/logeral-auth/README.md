# logeral-auth

Logeral auth client package: React components and auth helpers for Next.js apps that use the Logeral auth backend server (Clerk-style).

## Quick setup

1. **Add the package** – `npm install logeral-auth` (or workspace package).
2. **Create `src/logeral-auth.config.ts`** – set `authBaseUrl`, `protectedPaths`, and optionally `signInPath` (see Option A below).
3. **Create `middleware.ts`** – use `createAuthMiddleware(logeralAuthConfig)` and a **static** `config.matcher` array. Next.js requires the matcher to be static at compile time; when you change `protectedPaths`, update the matcher in middleware (use `getMiddlewareMatcher(logeralAuthConfig.protectedPaths)` to generate the list).
4. **Env** – set `NEXT_PUBLIC_AUTH_BASE_URL` to your auth backend. For Google OAuth, put `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` in your **backend** `.env` (you run the backend).

Protected routes are controlled only by `protectedPaths` in the config. Page components for protected routes stay the same as unprotected ones; no auth guards in `page.tsx`.

## Config (one place for URLs and protected routes)

Set auth backend URL and protected routes in one place so middleware and client stay in sync. **OAuth secrets (Google client secret, etc.) stay in your backend's `.env` only** – the Logeral platform does not hold them; you run the backend and set your own keys there.

### Option A: Config file (recommended)

Create a config file and use it in middleware and (optionally) in a provider so the client uses the same values:

```ts
// src/logeral-auth.config.ts (or logeral-auth.config.ts at project root)
import { createLogeralAuthConfig } from "logeral-auth";

export const logeralAuthConfig = createLogeralAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/chat", "/profile", "/dashboard"],
  signInPath: "/",
  nextParam: "next",
});
```

```ts
// middleware.ts
import { createAuthMiddleware } from "logeral-auth/server";
import { logeralAuthConfig } from "./logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

// Next.js requires a static matcher – keep in sync with protectedPaths in logeral-auth.config.ts.
// For each path use "/path" and "/path/:path*". Generate with getMiddlewareMatcher(logeralAuthConfig.protectedPaths).
export const config = {
  matcher: ["/chat", "/chat/:path*", "/profile", "/profile/:path*", "/dashboard", "/dashboard/:path*"],
};
```

Protected route pages (`page.tsx`) should be the same as unprotected pages: **do not put auth guards or redirect logic in the page**. Locking is done in config (protectedPaths + middleware matcher). When you change `protectedPaths`, update the matcher array in middleware to match.

**Protected route behavior** (`protectedRouteBehavior` in config):

- **`"redirect"`** (default): Unauthenticated users are redirected to `signInPath` with the login popup open (e.g. `/?next=/test&auth=open`). When they **close the popup**, the URL is cleared to just `signInPath`, so a refresh shows the main page instead of re-opening login.
- **`"in-place"`**: Middleware does not redirect; the protected page loads and shows the login overlay there. Wrap the protected route content with `<ProtectedRouteOverlay>` in that route's layout. After login the page refreshes; closing the overlay without logging in sends the user to `signInPath`.

Optionally wrap your app so client-side code (e.g. `getAuthBaseUrl()`) uses the same config:

```tsx
// app/layout.tsx
import { LogeralAuthConfigProvider } from "logeral-auth";
import { logeralAuthConfig } from "@/logeral-auth.config";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <LogeralAuthConfigProvider config={logeralAuthConfig}>
          {children}
        </LogeralAuthConfigProvider>
      </body>
    </html>
  );
}
```

### Option B: Env only

- `NEXT_PUBLIC_AUTH_BASE_URL` – backend URL (e.g. `https://3001.v7ren.com`).
- `LOGERAL_PROTECTED_PATHS` – optional comma-separated paths (e.g. `/chat,/profile`). If not set, no routes are protected (empty list).

You can still use `createAuthMiddleware(createLogeralAuthConfig({}))` in middleware so it reads from env.

## Setup

1. **Install**: `npm install logeral-auth` (or in a monorepo `"logeral-auth": "workspace:*"`).
2. **Next.js**: Add `transpilePackages: ["logeral-auth"]` in `next.config.ts`. If Tailwind doesn't style the package, add `node_modules/logeral-auth` to your content sources.

## Usage

### Server (RSC, Route Handlers, middleware)

```ts
import { getSessionServer } from "logeral-auth/server";
```

- **Server Components**: `const user = await getSessionServer(cookieHeader);` (build cookie header from `cookies()`).
- **Middleware**: Use `createAuthMiddleware(logeralAuthConfig)` and `getMiddlewareMatcher(logeralAuthConfig.protectedPaths)` as above.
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
} from "logeral-auth";
```

- **`useAuth()`** – `{ user, isSignedIn, isLoading, error, logout, updateProfile, refetch }`.
- **`LandingLoginButton`** – Sign in (opens popup) or signed-in UI. All customization via props; no external components to install or write:
  - **Labels/href:** `signInLabel`, `signedInLabel`, `signedInHref`, `loadingLabel` (defaults: "Sign in", "Profile", "/profile", "Loading…").
  - **When signed in:** `signedInDisplay: "link" | "user-button"` – `"link"` (default) shows a Profile-style link; `"user-button"` shows the built-in avatar dropdown. Use `userButtonShowApiKeys={true}` when using `"user-button"` if your backend supports API keys.
  - **Styling:** `className` (sign-in button and link when `signedInDisplay="link"`), `loadingClassName` (loading state).
  - **Escape hatch:** `renderSignIn`, `renderSignedIn`, `renderLoading` for fully custom UI. Closing the popup clears the URL to `signInPath` so refresh shows the main page.
- **`ProtectedRouteOverlay`** – For `protectedRouteBehavior: "in-place"`. Wraps protected content; shows login overlay when not signed in. Use in the layout for protected routes.
- **`UserButton`** – Avatar dropdown. Use `showApiKeys={true}` only if your backend supports `/v1/api-keys`.
- **`AuthPopup`** – Modal (email/password + Google). Control with `open` / `onOpenChange`.
- **`ProfileView`** – Default profile page content. Optional `showApiKeys` prop.

## Auth API routes (no visible /auth page)

Post-login redirect and platform-hosted Google OAuth live under `/api/auth/`. Easiest setup: from your Next.js app root run:

```bash
npx logeral-auth init
```

This creates `src/app/api/auth/google/`, `src/app/api/auth/callback/google/`, and `src/app/api/auth/session-callback/` with route files that re-export the package handlers. (If your app uses `app/` at the project root instead of `src/app/`, run the command from the project root; the CLI will write into `app/api/auth/` if it finds no `src/app`.)

Manual setup: add these route files and re-export from the package:

- **`src/app/api/auth/google/route.ts`** – `export { GET } from "logeral-auth/next-handlers/google";`
- **`src/app/api/auth/callback/google/route.ts`** – `export { GET } from "logeral-auth/next-handlers/google-callback";`
- **`src/app/api/auth/session-callback/route.ts`** – `export { GET } from "logeral-auth/next-handlers/session-callback";`

The backend should redirect after login to `{frontend_url}/api/auth/session-callback?next=...` (not `/auth/callback`). Platform-hosted callback uses the same path.

## Backend (Logeral server)

Your backend (you run it and set its env) must expose at least:

- `GET /auth/me`, `PATCH /auth/me`, `POST /auth/logout`
- `POST /auth/login`, `POST /auth/register`
- `GET /auth/google`, `GET /auth/oauth/google/callback` (Google OAuth)

Put **Google (and other OAuth) keys in your backend's `.env`** (e.g. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`). Logeral does not store these; your deployment holds them.

Optional: `GET/POST/DELETE /v1/api-keys` for API key management. If not implemented, use `<UserButton showApiKeys={false} />`.
