/**
 * GeninAuth – client package for Next.js apps using the GeninAuth (backend) server.
 *
 * Set NEXT_PUBLIC_AUTH_BASE_URL to your backend URL (e.g. https://3001.v7ren.com).
 */

// Client (hooks, getSession – use in client components)
export {
  getSession,
  useAuth,
  useApiKeys,
  listApiKeys,
  createApiKey,
  revokeApiKey,
  type User,
  type AuthState,
  type ApiKey,
  type CreatedApiKey,
} from "./client";

// Components
export { default as AuthPopup } from "./components/AuthPopup";
export { default as LandingLoginButton } from "./components/LandingLoginButton";
export { default as ProfileView } from "./components/ProfileView";
export { default as ProtectedRouteOverlay } from "./components/ProtectedRouteOverlay";
export { UserButton, UserButtonSkeleton } from "./components/UserButton";
export { GeninAuthConfigProvider } from "./GeninAuthConfigProvider";

// Config – set once so middleware and client use the same URLs and protected routes
export {
  getAuthBaseUrl,
  createGeninAuthConfig,
  setGeninAuthConfig,
  getGeninAuthConfig,
  getMiddlewareMatcher,
  type GeninAuthConfig,
} from "./config";
