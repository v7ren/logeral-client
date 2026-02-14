"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useAuth } from "../client";
import type { User } from "../client";
import { getAuthBaseUrl, getLogeralAuthConfig } from "../config";
import { UserButton } from "./UserButton";

const AuthPopup = dynamic(() => import("./AuthPopup"), { ssr: false });

const DEFAULT_SIGN_IN_LABEL = "Sign in";
const DEFAULT_SIGNED_IN_LABEL = "Profile";
const DEFAULT_SIGNED_IN_HREF = "/profile";
const DEFAULT_LOADING_LABEL = "Loading…";
const DEFAULT_BUTTON_CLASS =
  "inline-flex items-center justify-center min-w-[120px] px-4 py-2 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors";
const DEFAULT_LOADING_CLASS =
  "inline-flex items-center justify-center min-w-[120px] px-4 py-2 rounded-md bg-zinc-200 dark:bg-zinc-800 text-zinc-500";

export type LandingLoginButtonProps = {
  initialOpenAuth?: boolean;
  redirectTo?: string;
  initialUser?: User | null;
  allowEmailPassword?: boolean;
  /** Label for the sign-in button when not logged in. Default: "Sign in". */
  signInLabel?: string;
  /** Label for the link when logged in. Default: "Profile". */
  signedInLabel?: string;
  /** URL for the link when logged in. Default: "/profile". */
  signedInHref?: string;
  /** What to show when signed in: "link" (Profile link) or "user-button" (avatar dropdown). No custom component needed. */
  signedInDisplay?: "link" | "user-button";
  /** When signedInDisplay is "user-button", show "Manage API Keys" in the dropdown. Only if backend supports /v1/api-keys. */
  userButtonShowApiKeys?: boolean;
  /** Label shown while auth state is loading. Default: "Loading…". */
  loadingLabel?: string;
  /** Class name for the sign-in button and the signed-in link (used only when signedInDisplay is "link"). */
  className?: string;
  /** Class name for the loading state span. */
  loadingClassName?: string;
  /** Custom render for the sign-in button. Overrides signInLabel and className for the button. */
  renderSignIn?: (props: { onClick: () => void }) => React.ReactNode;
  /** Custom render for the signed-in state. Overrides signedInDisplay, signedInLabel, signedInHref, className. */
  renderSignedIn?: (props: { href: string }) => React.ReactNode;
  /** Custom render for the loading state. Overrides loadingLabel and loadingClassName. */
  renderLoading?: () => React.ReactNode;
};

/**
 * Clerk-style landing CTA:
 * - Signed in → link (default "Profile" to /profile) or custom via renderSignedIn
 * - Not signed in → "Sign in" button (opens auth popup) or custom via renderSignIn
 * - Unknown → "Loading…" or custom via renderLoading
 * When the user closes the popup, the URL is cleaned to signInPath (no next/auth params) so
 * refresh shows the main page instead of re-opening the login.
 */
export default function LandingLoginButton({
  initialOpenAuth = false,
  redirectTo = "/",
  initialUser = null,
  allowEmailPassword = false,
  signInLabel,
  signedInLabel,
  signedInHref,
  signedInDisplay,
  userButtonShowApiKeys = false,
  loadingLabel = DEFAULT_LOADING_LABEL,
  className = DEFAULT_BUTTON_CLASS,
  loadingClassName = DEFAULT_LOADING_CLASS,
  renderSignIn,
  renderSignedIn,
  renderLoading,
}: LandingLoginButtonProps) {
  const [open, setOpen] = useState(initialOpenAuth);
  const router = useRouter();
  const { isSignedIn, isLoading } = useAuth();
  const authBaseUrl = getAuthBaseUrl();
  const config = getLogeralAuthConfig();
  const { googleSignInUrl, signInPath = "/" } = config;

  const resolvedSignInLabel = signInLabel ?? config.defaultSignInLabel ?? DEFAULT_SIGN_IN_LABEL;
  const resolvedSignedInLabel = signedInLabel ?? config.defaultSignedInLabel ?? DEFAULT_SIGNED_IN_LABEL;
  const resolvedSignedInHref = signedInHref ?? config.defaultSignedInHref ?? DEFAULT_SIGNED_IN_HREF;
  const resolvedSignedInDisplay = signedInDisplay ?? config.defaultSignedInDisplay ?? "link";

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen && typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (url.searchParams.has("next") || url.searchParams.get("auth") === "open") {
          const cleanPath = (signInPath || "/").replace(/\/$/, "") || "/";
          router.replace(cleanPath);
        }
      }
    },
    [router, signInPath]
  );

  useEffect(() => {
    if (initialOpenAuth) setOpen(true);
  }, [initialOpenAuth]);

  const knownSignedIn = Boolean(initialUser) || isSignedIn;
  const stillLoading = !initialUser && isLoading;

  if (knownSignedIn) {
    if (renderSignedIn) {
      return <>{renderSignedIn({ href: resolvedSignedInHref })}</>;
    }
    if (resolvedSignedInDisplay === "user-button") {
      return <UserButton showApiKeys={userButtonShowApiKeys} />;
    }
    return (
      <Link href={resolvedSignedInHref} className={className}>
        {resolvedSignedInLabel}
      </Link>
    );
  }

  if (stillLoading) {
    if (renderLoading) {
      return <>{renderLoading()}</>;
    }
    return (
      <span className={loadingClassName} aria-busy="true">
        {loadingLabel}
      </span>
    );
  }

  return (
    <>
      {renderSignIn ? (
        renderSignIn({ onClick: () => setOpen(true) })
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={className}
        >
          {resolvedSignInLabel}
        </button>
      )}
      <AuthPopup
        open={open}
        onOpenChange={handleOpenChange}
        authBaseUrl={authBaseUrl}
        redirectTo={redirectTo}
        googleSignInUrl={googleSignInUrl}
        allowEmailPassword={allowEmailPassword}
      />
    </>
  );
}
