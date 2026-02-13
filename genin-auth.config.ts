/**
 * GeninAuth config: auth backend URL, protected routes, and sign-in redirect.
 *
 * - Self-hosted backend: you run the backend; Google keys go in backend/.env only.
 * - Platform-hosted backend: set googleSignInUrl below and put your Google keys in this app's .env (see .env.example).
 *
 * Protected routes: only paths listed in protectedPaths require login. Empty array = no protected routes.
 * When you change this list, update middleware.ts config.matcher to match (Next.js requires a static matcher).
 * Use: getMiddlewareMatcher(geninAuthConfig.protectedPaths) to generate the matcher array.
 */
import { createGeninAuthConfig } from "genin-auth";

export const geninAuthConfig = createGeninAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/test"],
  //上面這行是設定哪些頁面需要登入,如果沒有登入會被redirect到signInPath
  signInPath: "/",
  nextParam: "next",
  //上面這行是設定登入後要redirect到哪個頁面,如果沒有設定會redirect到signInPath
  /** Where to send the user after login when they didn't come from a protected route (e.g. clicked "Sign in" on landing). */
  defaultRedirectAfterLogin: "/profile",
  /**
   * "redirect" = send to sign-in page with login popup; closing the popup cleans the URL so refresh = main page.
   * "in-place" = show login overlay on the protected page; wrap route with <ProtectedRouteOverlay> in its layout.
   */
  protectedRouteBehavior: "in-place",
  //protectedRouteBehavior: "in-place",
  //這個是改成轉回去第16行寫的signinpath再開登入再redirect到原本觸發登入的頁面,inplace是直接在原本的頁面開登入,不轉到signinpath
  // Platform-hosted: your app does Google OAuth with your keys; uncomment and set:
  googleSignInUrl: "/api/auth/google",
});
