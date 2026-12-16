import { createLogeralAuthConfig } from "logeral-auth/server";

export const logeralAuthConfig = createLogeralAuthConfig({
  // Keep the matcher in middleware.ts in sync.
  protectedPaths: ["/chat", "/profile"],
  defaultRedirectAfterLogin: "/profile",
  googleSignInUrl: "/api/auth/google",
});
