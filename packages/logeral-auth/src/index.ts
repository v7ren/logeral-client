/**
 * Logeral auth – client package for Next.js apps using the Logeral auth backend.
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
export { default as AuthPopup, type AuthPopupProps } from "./components/AuthPopup";
export {
  default as LandingLoginButton,
  type LandingLoginButtonProps,
} from "./components/LandingLoginButton";
export { default as ProfileView, type ProfileViewProps } from "./components/ProfileView";
export { default as ProfileLink, type ProfileLinkProps } from "./components/ProfileLink";
export { default as ProtectedRouteOverlay, type ProtectedRouteOverlayProps } from "./components/ProtectedRouteOverlay";
export { default as SignOutButton, type SignOutButtonProps } from "./components/SignOutButton";
export { UserButton, UserButtonSkeleton, type UserButtonProps } from "./components/UserButton";
export { LogeralAuthConfigProvider } from "./LogeralAuthConfigProvider";

// Config – set once so middleware and client use the same URLs and protected routes
export {
  getAuthBaseUrl,
  createLogeralAuthConfig,
  setLogeralAuthConfig,
  getLogeralAuthConfig,
  getMiddlewareMatcher,
  type LogeralAuthConfig,
} from "./config";
