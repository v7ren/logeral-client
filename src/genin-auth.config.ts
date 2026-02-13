/**
 * GeninAuth config: auth backend URL, protected routes, and sign-in redirect.
 * Set NEXT_PUBLIC_AUTH_BASE_URL, GENIN_PUBLISHABLE_KEY in .env.
 * When you change protectedPaths, update middleware.ts config.matcher (use getMiddlewareMatcher(geninAuthConfig.protectedPaths)).
 */
import { createGeninAuthConfig } from "genin-auth";

export const geninAuthConfig = createGeninAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/test"],
  signInPath: "/",
  nextParam: "next",
  defaultRedirectAfterLogin: "/profile",
  protectedRouteBehavior: "in-place",
  googleSignInUrl: "/api/auth/google",
});
