import { createAuthMiddleware, getMiddlewareMatcher } from "logeral-auth/server";
import { logeralAuthConfig } from "./logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

export const config = {
  matcher: getMiddlewareMatcher(logeralAuthConfig.protectedPaths),
};
