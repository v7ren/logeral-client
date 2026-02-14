import { createAuthMiddleware } from "logeral-auth/server";
import { logeralAuthConfig } from "@/logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

// Next.js requires matcher to be a static array (compile-time). Keep in sync with protectedPaths in logeral-auth.config.ts:
// for each path add "/path" and "/path/:path*".
export const config = {
  matcher: ["/test", "/test/:path*"],
};
