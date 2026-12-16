import { createAuthMiddleware } from "logeral-auth/server";
import { logeralAuthConfig } from "./logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

// Next.js reads this at build time, so it cannot be computed from protectedPaths.
export const config = {
  matcher: ["/chat/:path*", "/profile/:path*"],
};
