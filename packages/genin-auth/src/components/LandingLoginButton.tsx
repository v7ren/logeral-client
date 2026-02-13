"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useAuth } from "../client";
import type { User } from "../client";
import { getAuthBaseUrl, getGeninAuthConfig } from "../config";

const AuthPopup = dynamic(() => import("./AuthPopup"), { ssr: false });

/**
 * Clerk-style landing CTA:
 * - Signed in → "Profile" (link to /profile)
 * - Not signed in → "Sign in" (opens auth popup)
 * - Unknown → "Loading…"
 * When the user closes the popup, the URL is cleaned to signInPath (no next/auth params) so
 * refresh shows the main page instead of re-opening the login.
 */
export default function LandingLoginButton({
  initialOpenAuth = false,
  redirectTo = "/",
  initialUser = null,
  allowEmailPassword = false,
}: {
  initialOpenAuth?: boolean;
  redirectTo?: string;
  initialUser?: User | null;
  allowEmailPassword?: boolean;
}) {
  const [open, setOpen] = useState(initialOpenAuth);
  const router = useRouter();
  const { isSignedIn, isLoading } = useAuth();
  const authBaseUrl = getAuthBaseUrl();
  const { googleSignInUrl, signInPath = "/" } = getGeninAuthConfig();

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
    return (
      <Link
        href="/profile"
        className="inline-flex items-center justify-center min-w-[120px] px-4 py-2 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors"
      >
        Profile
      </Link>
    );
  }

  if (stillLoading) {
    return (
      <span
        className="inline-flex items-center justify-center min-w-[120px] px-4 py-2 rounded-md bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
        aria-busy="true"
      >
        Loading…
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center min-w-[120px] px-4 py-2 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors"
      >
        Sign in
      </button>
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
