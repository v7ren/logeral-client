/**
 * Logeral auth client config. Set once (e.g. from your app's config file or env) so the same
 * settings drive middleware, session checks, and components. OAuth secrets (Google client
 * secret, etc.) stay in your backend .env only; this config is for URLs and route rules.
 */

export type LogeralAuthConfig = {
  /** Logeral auth backend URL (e.g. https://3001.v7ren.com). Used for /auth/me, /auth/login, etc. */
  authBaseUrl: string;
  /**
   * Paths that require a signed-in user. Middleware redirects to signInPath if not authenticated.
   * Use path segments; middleware will also match subpaths (e.g. "/chat" matches /chat and /chat/foo).
   */
  protectedPaths: string[];
  /**
   * Where to send unauthenticated users (default "/").
   * Query params "next" (redirect after login) and "auth=open" (open popup) are appended.
   */
  signInPath?: string;
  /** Query param name for the redirect-after-login URL (default "next"). */
  nextParam?: string;
  /** Query param name/value to open auth popup on sign-in page (default { auth: "open" }). */
  signInSearchParams?: Record<string, string>;
  /**
   * When set, the Google sign-in button sends users here instead of authBaseUrl/auth/google.
   * Use for platform-hosted backend: your app does Google OAuth with your keys (e.g. /api/auth/google).
   */
  googleSignInUrl?: string;
  /**
   * Default path to redirect to after login when there is no "next" in the URL
   * (e.g. when the user clicked "Sign in" on the landing page). When coming from a protected
   * route, "next" is set by middleware and takes precedence.
   */
  defaultRedirectAfterLogin?: string;
  /**
   * How to handle unauthenticated users on protected routes:
   * - "redirect": redirect to signInPath with login popup (e.g. /?next=/test&auth=open). Close popup then refresh → clean main page (URL is cleared on close).
   * - "in-place": do not redirect; let the page load and show the login overlay there. Use <ProtectedRouteOverlay> in the layout for protected routes. After login the page refreshes; closing without login sends user to signInPath.
   */
  protectedRouteBehavior?: "redirect" | "in-place";
  /**
   * Publishable key (pk_xxx) from Logeral dashboard. Identifies your application for verified-login and /auth/*.
   * Set LOGERAL_PUBLISHABLE_KEY in env or pass here. Optional: omit for single-tenant / default app.
   */
  publishableKey?: string;
  /**
   * Secret key (sk_xxx) for server-side only. Do not expose to the browser. Used when calling backend from API routes.
   */
  secretKey?: string;
  /** Where to redirect after logout (e.g. "/" or signInPath). Used by SignOutButton when redirectTo prop is not set. */
  logoutRedirectPath?: string;
  /** Default href for ProfileLink when href prop is not set (e.g. "/profile"). */
  defaultProfileHref?: string;
  /** Default label for LandingLoginButton sign-in button (e.g. "Sign in"). Props override. */
  defaultSignInLabel?: string;
  /** Default label for LandingLoginButton when signed in (e.g. "Profile"). Props override. */
  defaultSignedInLabel?: string;
  /** Default href for LandingLoginButton when signed in (e.g. "/profile"). Props override. */
  defaultSignedInHref?: string;
  /** Default signed-in display: "link" or "user-button". Props override. */
  defaultSignedInDisplay?: "link" | "user-button";
  /** Default theme for AuthPopup: "dark" | "light". Can be overridden by AuthPopup defaultTheme prop. */
  defaultAuthPopupTheme?: "dark" | "light";
  /** App name shown in AuthPopup when appName prop not set (e.g. "Sign in to MyApp"). */
  authPopupAppName?: string;
  /** Logo URL shown at top of AuthPopup when logoUrl prop not set. */
  authPopupLogoUrl?: string;
  /** When set (ms), useAuth refetches session on this interval. Default 0 = no refetch. */
  refetchInterval?: number;
};

const DEFAULT_CONFIG: LogeralAuthConfig = {
  authBaseUrl: "https://3001.v7ren.com",
  protectedPaths: [],
  signInPath: "/",
  nextParam: "next",
  signInSearchParams: { auth: "open" },
  protectedRouteBehavior: "redirect",
};

/** Module-level config (set by app via setLogeralAuthConfig or createLogeralAuthConfig). */
let appConfig: LogeralAuthConfig | null = null;

/**
 * Create config with defaults. Use in your app's config file so you only set what you need.
 * Env: NEXT_PUBLIC_AUTH_BASE_URL, optional LOGERAL_PROTECTED_PATHS (comma-separated).
 */
export function createLogeralAuthConfig(
  overrides: Partial<LogeralAuthConfig> & { authBaseUrl?: string }
): LogeralAuthConfig {
  const fromEnv = {
    authBaseUrl:
      typeof process !== "undefined" && process.env?.NEXT_PUBLIC_AUTH_BASE_URL
        ? process.env.NEXT_PUBLIC_AUTH_BASE_URL
        : DEFAULT_CONFIG.authBaseUrl,
    protectedPaths:
      typeof process !== "undefined" && process.env?.LOGERAL_PROTECTED_PATHS
        ? process.env.LOGERAL_PROTECTED_PATHS.split(",").map((p) => p.trim()).filter(Boolean)
        : undefined,
    publishableKey:
      typeof process !== "undefined"
        ? (process.env.LOGERAL_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY)
        : undefined,
    secretKey: typeof process !== "undefined" ? process.env.LOGERAL_SECRET_KEY : undefined,
  };
  const merged: LogeralAuthConfig = {
    ...DEFAULT_CONFIG,
    ...fromEnv,
    ...overrides,
    protectedPaths: overrides.protectedPaths ?? fromEnv.protectedPaths ?? [],
  };
  return merged;
}

/**
 * Set config (e.g. in root layout or a provider). Use this so client-side code (getAuthBaseUrl,
 * components) uses the same authBaseUrl and sign-in URL as your middleware.
 */
export function setLogeralAuthConfig(config: LogeralAuthConfig | Partial<LogeralAuthConfig>): void {
  appConfig = { ...DEFAULT_CONFIG, ...appConfig, ...config };
}

/**
 * Get current config. Returns defaults + any set values. Used by middleware and server helpers.
 */
export function getLogeralAuthConfig(): LogeralAuthConfig {
  if (appConfig) return { ...DEFAULT_CONFIG, ...appConfig };
  return createLogeralAuthConfig({});
}

/**
 * Auth base URL for fetch calls. Prefers set config, then NEXT_PUBLIC_AUTH_BASE_URL, then default.
 */
export function getAuthBaseUrl(): string {
  const c = appConfig ?? (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_AUTH_BASE_URL
    ? { ...DEFAULT_CONFIG, authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL }
    : null);
  return c?.authBaseUrl ?? DEFAULT_CONFIG.authBaseUrl;
}

/**
 * Build Next.js middleware matcher array from protected paths.
 * E.g. ["/chat", "/profile"] -> ["/chat", "/chat/:path*", "/profile", "/profile/:path*"]
 */
export function getMiddlewareMatcher(protectedPaths: string[]): string[] {
  const set = new Set<string>();
  for (const p of protectedPaths) {
    const base = p.replace(/\/\*?$/, "");
    set.add(base);
    if (!base.endsWith("/")) set.add(`${base}/:path*`);
  }
  return Array.from(set);
}
