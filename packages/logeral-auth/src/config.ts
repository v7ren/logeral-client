/** Settings shared by the middleware and the components. Reaches the browser, so never put a secret here. */
export type LogeralAuthConfig = {
  /** URL of the logeral-server backend. Default: NEXT_PUBLIC_AUTH_BASE_URL, then http://localhost:3001. */
  authBaseUrl: string;
  /** Publishable key (pk_...) of your application. Default: NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY. */
  publishableKey?: string;
  /** Paths that need a signed-in user. Subpaths are included. Keep the middleware matcher in sync. */
  protectedPaths: string[];
  /** Where signed-out users are sent. Default: "/". */
  signInPath?: string;
  /** Query parameter holding the path to return to after login. Default: "next". */
  nextParam?: string;
  /** Query parameters that tell the sign-in page to open the popup. Default: { auth: "open" }. */
  signInSearchParams?: Record<string, string>;
  /** Route in your app that starts Google sign-in. Default: the backend's /auth/google. */
  googleSignInUrl?: string;
  /** Where to go after login when the URL names no path. */
  defaultRedirectAfterLogin?: string;
  /**
   * What signed-out users get on a protected path:
   * - "redirect" (default): the middleware sends them to signInPath.
   * - "in-place": the page loads and ProtectedRouteOverlay covers it. This does not keep the content private.
   */
  protectedRouteBehavior?: "redirect" | "in-place";
  /** Where SignOutButton goes after logout. Default: signInPath. */
  logoutRedirectPath?: string;
  /** Default href of ProfileLink. */
  defaultProfileHref?: string;
  /** Defaults for the LandingLoginButton props of the same name. */
  defaultSignInLabel?: string;
  defaultSignedInLabel?: string;
  defaultSignedInHref?: string;
  defaultSignedInDisplay?: "link" | "user-button";
  /** Defaults for AuthPopup. */
  defaultAuthPopupTheme?: "dark" | "light";
  authPopupAppName?: string;
  authPopupLogoUrl?: string;
  /** Milliseconds between session checks in useAuth. Default: only on mount. */
  refetchInterval?: number;
};

// Next.js inlines these only when written out in full.
const defaults = (): LogeralAuthConfig => ({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL || "http://localhost:3001",
  publishableKey: process.env.NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY,
  protectedPaths: [],
  signInPath: "/",
  nextParam: "next",
  signInSearchParams: { auth: "open" },
  protectedRouteBehavior: "redirect",
});

let current: LogeralAuthConfig | null = null;

export function createLogeralAuthConfig(overrides: Partial<LogeralAuthConfig>): LogeralAuthConfig {
  const set = Object.fromEntries(Object.entries(overrides).filter(([, value]) => value !== undefined));
  return { ...defaults(), ...set };
}

/** Make `config` the one the components use. LogeralAuthConfigProvider does this for you. */
export function setLogeralAuthConfig(config: LogeralAuthConfig): void {
  current = config;
}

export function getLogeralAuthConfig(): LogeralAuthConfig {
  return current ?? defaults();
}

export function getAuthBaseUrl(): string {
  return getLogeralAuthConfig().authBaseUrl.replace(/\/$/, "");
}

/** Header that tells the backend which application the request belongs to. */
export function appHeaders(): Record<string, string> {
  const { publishableKey } = getLogeralAuthConfig();
  return publishableKey ? { "X-Logeral-Client-Id": publishableKey } : {};
}
