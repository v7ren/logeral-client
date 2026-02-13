import { createAuthMiddleware } from "genin-auth/server";
import { geninAuthConfig } from "@/genin-auth.config";

export const middleware = createAuthMiddleware(geninAuthConfig);

// Next.js requires matcher to be a static array (compile-time). Keep in sync with protectedPaths in genin-auth.config.ts:
// for each path add "/path" and "/path/:path*".
export const config = {
  matcher: ["/test", "/test/:path*"],
};
