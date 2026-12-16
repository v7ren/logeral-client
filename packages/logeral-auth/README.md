# logeral-auth

React components, a session hook and middleware for Next.js apps (App Router, Next.js 14+) that use [logeral-server](https://github.com/v7ren/logeral-server).

## Install

The package is not on npm. Copy this folder into your project, for example to `packages/logeral-auth`, and install it from there:

```bash
npm install ./packages/logeral-auth
npx logeral-auth init
```

`init` adds the auth routes, `logeral-auth.config.ts` and `middleware.ts`. It never overwrites a file that exists.

The package ships TypeScript source, so Next.js has to compile it:

```ts
// next.config.ts
const nextConfig = { transpilePackages: ["logeral-auth"] };
```

The components are styled with Tailwind CSS. If their styles are missing, add the folder to your Tailwind sources, for example `@source "../../packages/logeral-auth/src";` in your CSS.

Set `NEXT_PUBLIC_AUTH_BASE_URL` and `NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY`. The [example env file](../../.env.example) lists the rest.

## Set up

Wrap your root layout so the components use your config:

```tsx
import { LogeralAuthConfigProvider } from "logeral-auth";
import { logeralAuthConfig } from "@/logeral-auth.config";

<LogeralAuthConfigProvider config={logeralAuthConfig}>{children}</LogeralAuthConfigProvider>
```

The config is sent to the browser. Keep secrets out of it.

To protect a page, add its path in two places: `protectedPaths` in the config and `matcher` in `middleware.ts`. Signed-out users are then sent to `signInPath` with the popup open, and return to the page after login.

All options are described in [`src/config.ts`](src/config.ts).

## Components

| Export | What it does |
|--------|--------------|
| `LandingLoginButton` | Sign-in button that becomes a profile link or avatar menu when signed in |
| `AuthPopup` | The login popup by itself |
| `UserButton` | Avatar with a menu |
| `ProfileView` | Profile page content with an editable name |
| `ProfileLink`, `SignOutButton` | A link and a button |
| `ProtectedRouteOverlay` | Blurs a page until login. Visual only: the content still reaches the browser |

## Session

In a client component:

```tsx
const { user, isSignedIn, isLoading, error, logout, updateProfile, refetch } = useAuth();
```

On the server:

```ts
import { cookies } from "next/headers";
import { getSessionServer } from "logeral-auth/server";

const user = await getSessionServer((await cookies()).toString());
```

The middleware only covers pages in its matcher. Check the session with `getSessionServer` in every route handler and server action that needs a user.
