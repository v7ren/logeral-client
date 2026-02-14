# logeral-auth components

Reusable UI components and hooks for Next.js apps using the Logeral auth backend. All components are client-side and hit the auth backend at `authBaseUrl` (from config or `NEXT_PUBLIC_AUTH_BASE_URL`).

---

## Overview

| Component / export | What it is | Primary use case |
|-------------------|------------|-------------------|
| **LandingLoginButton** | One CTA: sign-in button or signed-in link/avatar | Hero, navbar: "Get started" / "Sign in" that becomes Profile or UserButton when logged in |
| **SignOutButton** | Button that logs out and redirects | Nav, profile, sidebar: "Log out" with optional redirect |
| **ProfileLink** | Link to profile (or any href) | Nav/header: "Profile" or "My account" link |
| **UserButton** | Avatar + dropdown (profile link, API keys, sign out) | Header: user menu when signed in |
| **AuthPopup** | Modal: email/password + Google (and optional GitHub) | Opened by LandingLoginButton or ProtectedRouteOverlay; can be used standalone |
| **ProfileView** | Full profile page: avatar, name edit, email, CTA link | Profile route: drop-in profile page content |
| **ProtectedRouteOverlay** | Wraps children; shows login overlay when not signed in | Protected layouts when `protectedRouteBehavior: "in-place"` |
| **LogeralAuthConfigProvider** | Sets config for client (authBaseUrl, etc.) | Root layout: one place to pass config |
| **useAuth** | Hook: user, loading, logout, updateProfile, refetch | Any client component that needs session or actions |
| **getSession** (client) | Fetches current user (e.g. for client-side checks) | Client code that needs a one-off session check |
| **getSessionServer** | Server-side session from cookie header | RSC / route handlers: pass `cookies()` as header |
| **useApiKeys** / **listApiKeys** / **createApiKey** / **revokeApiKey** | API key CRUD (optional backend) | UserButton with `showApiKeys`; custom API key UI |

---

## 1. LandingLoginButton

**What it is**  
A single slot that shows one of three states: loading, signed-in UI, or sign-in CTA. No custom component required: configure with props (and optional config defaults).

**Capabilities**  
- **Not signed in:** Renders a button (or custom `renderSignIn`) that opens the auth popup.  
- **Signed in:** Renders a link to profile (or the built-in **UserButton** avatar dropdown) or custom `renderSignedIn`.  
- **Loading:** Renders a loading label/span or custom `renderLoading`.  
- Labels, href, and classNames are configurable; config can provide defaults (`defaultSignInLabel`, `defaultSignedInLabel`, `defaultSignedInHref`, `defaultSignedInDisplay`).

**Use cases**  
- Landing hero: "Get started" that becomes user avatar when logged in.  
- Navbar: one CTA that is either "Sign in" or Profile / UserButton.  
- Any single-slot entry point where you don’t want to build custom auth UI.

**Technical**  
- **APIs:** None directly. Uses **useAuth** (which calls `GET /auth/me` on mount and, if set, on `refetchInterval`).  
- **Auth flow:** Opens **AuthPopup** on click when not signed in. After login, redirect is handled by AuthPopup or by the app (e.g. `redirectTo`).  
- **Config:** Reads `getLogeralAuthConfig()` for `googleSignInUrl`, `signInPath`, and optional defaults for labels/href/display.  
- **Clean URL:** When the popup closes, it can replace the URL to remove `?auth=open` and `next` (via `useRouter().replace(signInPath)`).

---

## 2. SignOutButton

**What it is**  
A button that calls logout and then redirects. Renders nothing when the user is not signed in.

**Capabilities**  
- Custom `label` and `className`.  
- Optional `redirectTo`; otherwise uses `logoutRedirectPath` from config, then `signInPath`, then `"/"`.

**Use cases**  
- Header or nav: "Log out" link/button.  
- Profile page or sidebar: explicit sign-out action.  
- Anywhere you want a dedicated logout control without the UserButton dropdown.

**Technical**  
- **APIs:** Uses **useAuth().logout**, which calls `POST ${authBaseUrl}/auth/logout` with `credentials: "include"`.  
- **Redirect:** After logout, client-side redirect via `router.push(path)`. Path is `redirectTo ?? config.logoutRedirectPath ?? signInPath ?? "/"`.  
- **Config:** `getLogeralAuthConfig().logoutRedirectPath`, `signInPath`.

---

## 3. ProfileLink

**What it is**  
A Next.js `Link` to the profile page (or any href), with configurable label and className.

**Capabilities**  
- Default href from config (`defaultProfileHref`) or `"/profile"`.  
- No auth check: always renders the link (use on protected routes or show conditionally with `useAuth().isSignedIn` if needed).

**Use cases**  
- Nav: "Profile" or "My account" link.  
- Header next to UserButton.  
- Footer or sidebar profile link.

**Technical**  
- **APIs:** None. Pure navigation.  
- **Config:** `getLogeralAuthConfig().defaultProfileHref`.

---

## 4. UserButton

**What it is**  
Avatar (or placeholder) that toggles a dropdown with user info, optional Profile link, optional "Manage API Keys", and Sign out.

**Capabilities**  
- **Trigger:** Avatar image or icon; customizable via `className`.  
- **Dropdown:** Optional `profileHref` + `profileLabel`; optional API keys item (when `showApiKeys` and backend supports it); sign out. Labels and panel styling via props (`signOutLabel`, `manageApiKeysLabel`, `profileLabel`, `dropdownClassName`).  
- When not signed in or still loading, renders nothing or a loading skeleton.

**Use cases**  
- App header: main user menu.  
- Used inside **LandingLoginButton** when `signedInDisplay="user-button"`.  
- Anywhere you want avatar + dropdown without building it yourself.

**Technical**  
- **APIs:**  
  - **useAuth:** session from `GET /auth/me`; **logout** via `POST /auth/logout` (same as SignOutButton).  
  - **useApiKeys** (when `showApiKeys`): `GET /v1/api-keys`, `POST /v1/api-keys`, `DELETE /v1/api-keys/:id`.  
- **Config:** None required; uses same auth base URL and session as rest of app.

---

## 5. AuthPopup

**What it is**  
Modal dialog for sign-in and register: email/password form plus optional Google (and GitHub placeholder). Supports title/logo and labels.

**Capabilities**  
- **Email/password:** `POST /auth/login` or `POST /auth/register` to `authBaseUrl`.  
- **Google:** Full-page redirect to `googleSignInUrl` (e.g. app’s `/api/auth/google`) or `authBaseUrl/auth/google` with `?next=`.  
- **Theme:** Dark/light via `defaultTheme` or config `defaultAuthPopupTheme`.  
- **Labels:** Sign in / Register button, "or continue with", optional title; optional `appName` / `logoUrl` (or from config).  
- **Visibility:** `showGoogle` to hide Google (and the divider + social row).  
- **Post-login:** Redirect to `redirectTo` or call `onLoginSuccess` (e.g. for in-place overlay reload).

**Use cases**  
- Opened by **LandingLoginButton** when user clicks sign in.  
- Opened by **ProtectedRouteOverlay** when user is not signed in (in-place behavior).  
- Standalone: control with `open` / `onOpenChange` for custom flows.

**Technical**  
- **APIs:**  
  - **Email/password:** `POST ${authBaseUrl}/auth/login` or `POST ${authBaseUrl}/auth/register` with `{ email, password [, name ] }`, `credentials: "include"`.  
  - **Google:** No direct API call; sets `window.location.href` to `googleSignInUrl` or `${authBaseUrl}/auth/google?next=...`. Backend handles OAuth and redirect to session-callback.  
- **Config:** `getLogeralAuthConfig()` for `defaultAuthPopupTheme`, `authPopupAppName`, `authPopupLogoUrl` when props not set.  
- **Base URL:** `authBaseUrl` from props or env `NEXT_PUBLIC_AUTH_BASE_URL`.

---

## 6. ProfileView

**What it is**  
Full profile page content: header with title and UserButton, avatar, editable display name, email, provider, and optional CTA link.

**Capabilities**  
- **Name edit:** Inline edit with Save/Cancel; calls **updateProfile**.  
- **Labels:** `title`, `saveLabel`, `cancelLabel`, `ctaLabel`, `ctaHref` (empty string hides the CTA).  
- **Optional:** `showApiKeys` passed to embedded UserButton.  
- Renders nothing when there is no user; shows loading state while session is loading.

**Use cases**  
- Profile route: e.g. `app/profile/page.tsx` with `<ProfileView />`.  
- One-off profile screen with optional "Back to home" / "Dashboard" CTA.

**Technical**  
- **APIs:**  
  - **useAuth:** session via `GET /auth/me`; **updateProfile** via `PATCH ${authBaseUrl}/auth/me` with `{ name }`, `credentials: "include"`.  
  - **refetch** after update to refresh UI (calls `GET /auth/me` again).  
- No direct route or config beyond what useAuth uses.

---

## 7. ProtectedRouteOverlay

**What it is**  
Wrapper that shows children only when the user is signed in. When not signed in, shows a loading spinner then a blurred page with **AuthPopup** on top and an optional `message`.

**Capabilities**  
- **Loading:** Configurable `loadingClassName` for the spinner container.  
- **Message:** Optional `message` string above the overlay.  
- **Auth:** Uses **useAuth** and **AuthPopup** with `redirectTo={pathname}`, `onLoginSuccess` to reload so the user stays on the same URL.  
- **Close without login:** Replaces URL with `signInPath` so the next refresh shows the main sign-in page.

**Use cases**  
- Protected layouts when config uses `protectedRouteBehavior: "in-place"` (no redirect to sign-in page; overlay on the same page).  
- Wrap layout or page content that must be visible only when authenticated.

**Technical**  
- **APIs:** Uses **useAuth** only (`GET /auth/me`). When not signed in, renders **AuthPopup**, which performs login/register or Google redirect (see AuthPopup).  
- **Config:** `getLogeralAuthConfig()` for `signInPath`, `googleSignInUrl`; **getAuthBaseUrl()** for AuthPopup.  
- No direct backend call from the overlay itself beyond what useAuth and AuthPopup do.

---

## 8. LogeralAuthConfigProvider

**What it is**  
A React context provider that sets the shared auth config (authBaseUrl, protectedPaths, signInPath, etc.) for the client so hooks and components use the same values as middleware.

**Capabilities**  
- Accepts `config` (e.g. from `logeral-auth.config.ts`).  
- Child components and hooks that call `getLogeralAuthConfig()` or `getAuthBaseUrl()` will see this config.

**Use cases**  
- Root layout: wrap the app so all auth components and useAuth use the same URLs and rules.  
- Optional if you set config elsewhere (e.g. before first render or via middleware-only config).

**Technical**  
- **APIs:** None. Only calls `setLogeralAuthConfig(config)` so module-level config is set.  
- No network requests.

---

## 9. useAuth (hook)

**What it is**  
Hook that exposes the current session (user, loading, error), plus logout, updateProfile, and refetch.

**Capabilities**  
- **Session:** `user`, `isLoading`, `error`, `isSignedIn`.  
- **Actions:** `logout()`, `updateProfile({ name })`, `refetch()`.  
- **Refetch interval:** If config has `refetchInterval` (ms), runs a timer that calls the same session fetch on that interval.

**Use cases**  
- Any client component that needs to show the user, show/hide UI by auth state, or trigger logout/update.  
- Used internally by LandingLoginButton, SignOutButton, UserButton, ProfileView, ProtectedRouteOverlay.

**Technical**  
- **APIs:**  
  - **Session:** `GET ${getAuthBaseUrl()}/auth/me` with `credentials: "include"` and optional `X-Logeral-Client-Id` from publishableKey.  
  - **Logout:** `POST ${getAuthBaseUrl()}/auth/logout` with `credentials: "include"`. On success, if current path is in `protectedPaths`, full-page redirect to `signInPath`.  
  - **Update profile:** `PATCH ${getAuthBaseUrl()}/auth/me` with `Content-Type: application/json` and `{ name }`, `credentials: "include"`.  
- **Config:** `getLogeralAuthConfig().refetchInterval` for optional refetch timer; `protectedPaths`, `signInPath` for logout redirect.

---

## 10. getSession (client) and getSessionServer (server)

**getSession(cookies?: string)**  
- **What:** Fetches current user from the auth backend.  
- **Use:** Client-side one-off check (e.g. before a redirect).  
- **API:** `GET ${getAuthBaseUrl()}/auth/me` with `credentials: "include"` and optional `Cookie` header and publishable key header.

**getSessionServer(cookieHeader)**  
- **What:** Same session fetch for server context (RSC, route handlers).  
- **Use:** Pass the result of `cookies().getAll()` formatted as a single Cookie header string.  
- **API:** Same `GET /auth/me` with that Cookie header (and publishable key if set).

---

## 11. API keys (useApiKeys, listApiKeys, createApiKey, revokeApiKey)

**What it is**  
Optional API key management: list, create, revoke. Only works if the Logeral backend implements the API key endpoints.

**Capabilities**  
- **useApiKeys:** Hook with `keys`, `isLoading`, `createKey()`, `revokeKey(id)`, and refetch.  
- **listApiKeys:** `GET /v1/api-keys`.  
- **createApiKey:** `POST /v1/api-keys` with optional `{ name }`.  
- **revokeApiKey:** `DELETE /v1/api-keys/:id`.

**Use cases**  
- **UserButton** with `showApiKeys={true}` shows "Manage API Keys" and opens a modal that uses these.  
- Custom settings or developer pages for API key management.

**Technical**  
- **APIs:** All to `${getAuthBaseUrl()}/v1/api-keys` (and `.../v1/api-keys/:id` for delete), with `credentials: "include"`.  
- If the backend does not implement these, use `showApiKeys={false}` and do not rely on API key UI.

---

## Backend endpoints summary

| Endpoint | Method | Used by |
|----------|--------|--------|
| `/auth/me` | GET | useAuth, getSession, getSessionServer, ProfileView (via useAuth) |
| `/auth/me` | PATCH | useAuth.updateProfile, ProfileView |
| `/auth/logout` | POST | useAuth.logout, SignOutButton, UserButton |
| `/auth/login` | POST | AuthPopup (email/password) |
| `/auth/register` | POST | AuthPopup (email/password) |
| `/auth/google` (or app’s googleSignInUrl) | GET (redirect) | AuthPopup (Google button) |
| `/v1/api-keys` | GET, POST | useApiKeys, UserButton API keys modal |
| `/v1/api-keys/:id` | DELETE | useApiKeys, UserButton API keys modal |