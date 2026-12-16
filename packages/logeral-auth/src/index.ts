export { getSession, useAuth, type AuthState } from "./client";
export type { User } from "./user";

export { default as AuthPopup, type AuthPopupProps } from "./components/AuthPopup";
export { default as LandingLoginButton, type LandingLoginButtonProps } from "./components/LandingLoginButton";
export { default as ProfileLink, type ProfileLinkProps } from "./components/ProfileLink";
export { default as ProfileView, type ProfileViewProps } from "./components/ProfileView";
export { default as ProtectedRouteOverlay, type ProtectedRouteOverlayProps } from "./components/ProtectedRouteOverlay";
export { default as SignOutButton, type SignOutButtonProps } from "./components/SignOutButton";
export { UserButton, type UserButtonProps } from "./components/UserButton";

export { LogeralAuthConfigProvider } from "./LogeralAuthConfigProvider";
export {
  createLogeralAuthConfig,
  getAuthBaseUrl,
  getLogeralAuthConfig,
  setLogeralAuthConfig,
  type LogeralAuthConfig,
} from "./config";
export { safeNext } from "./safe-next";
