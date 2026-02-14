# Logeral Client

Next.js client app that uses **Logeral** for authentication. Connect to your auth backend (session cookies, email/password, Google OAuth) and protect routes with middleware.

---

## Quick start

### Install

```bash
npm install
```

### Run

```bash
npm run dev
```

Open **http://localhost:3000**. You’ll see the landing page; **Sign in** opens the auth popup.

---

## What’s what

| Item | Description |
|------|-------------|
| **Next.js app** | This repo – landing page, `/chat`, `/profile`, `/test`, protected routes |
| **logeral-auth** | Client package (in `packages/logeral-auth`) – `useAuth()`, `getSessionServer()`, components |
| **Auth backend** | Separate repo ([logeral-server](https://github.com/v7ren/logeral-server)) – Flask server with `/auth/login`, `/auth/register`, `/auth/me`, Google OAuth, etc. |

The frontend never stores passwords. It talks to the backend over `fetch(..., credentials: 'include')`; the backend sets a session cookie and returns user info from `GET /auth/me`.

---

## Setup

### 1. Environment

Copy the example env and set your auth backend URL:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:3001
```

Use your backend URL (local or production). The backend repo is [logeral-server](https://github.com/v7ren/logeral-server).

### 2. Config

Edit `src/logeral-auth.config.ts` to set protected routes and options:

```ts
import { createLogeralAuthConfig } from "logeral-auth";

export const logeralAuthConfig = createLogeralAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/chat", "/profile", "/test"],
  signInPath: "/",
  defaultRedirectAfterLogin: "/profile",
});
```

### 3. Run the backend

The client needs a running auth backend. Clone and run [logeral-server](https://github.com/v7ren/logeral-server):

```bash
git clone https://github.com/v7ren/logeral-server.git
cd logeral-server/backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env: FLASK_SECRET_KEY, FRONTEND_URL, Google OAuth vars
python app.py
```

Backend runs at `http://localhost:3001` by default.

---

## How to use

### Pages

- **`/`** – Landing page with Sign in
- **`/chat`** – Protected chat page
- **`/profile`** – Protected profile page
- **`/test`** – Protected test page
- **`/auth/callback`** – OAuth callback (used by backend after Google sign-in)

### Auth components

```tsx
import {
  useAuth,
  LandingLoginButton,
  UserButton,
  AuthPopup,
  ProfileView,
} from "logeral-auth";

// Hook
const { user, isSignedIn, isLoading, logout } = useAuth();

// Landing CTA
<LandingLoginButton initialUser={initialUser} redirectTo="/chat" allowEmailPassword />

// Header avatar + dropdown
<UserButton />

// Full profile page
<ProfileView />
```

### Server / middleware

```ts
import { getSessionServer } from "logeral-auth/server";
import { createAuthMiddleware, getMiddlewareMatcher } from "logeral-auth/server";
import { logeralAuthConfig } from "@/logeral-auth.config";

// Middleware protects /chat, /profile, /test
export const middleware = createAuthMiddleware(logeralAuthConfig);
export const config = { matcher: getMiddlewareMatcher(logeralAuthConfig.protectedPaths) };
```

Protected routes redirect to `/?auth=open&next=/chat` when not logged in.

---

## Project structure

```
logeral-client/
├── packages/
│   └── logeral-auth/       # Auth SDK (useAuth, components, server utils)
├── src/
│   ├── app/
│   │   ├── page.tsx      # Landing
│   │   ├── chat/
│   │   ├── profile/
│   │   ├── test/
│   │   └── api/auth/     # Google OAuth routes (platform-hosted mode)
│   └── logeral-auth.config.ts
├── middleware.ts
├── .env.example
└── package.json
```

---

## Using logeral-auth in another project

1. Publish `packages/logeral-auth` to npm, or copy it into your project.
2. Install: `npm install logeral-auth`
3. Add to `next.config.ts`:

   ```ts
   transpilePackages: ["logeral-auth"],
   ```

4. Set `NEXT_PUBLIC_AUTH_BASE_URL` and config as above.

---

## Learn more

- [Next.js docs](https://nextjs.org/docs)
- [logeral-server](https://github.com/v7ren/logeral-server) – auth backend
