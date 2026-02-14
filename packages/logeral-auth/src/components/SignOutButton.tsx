"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../client";
import { getLogeralAuthConfig } from "../config";

export type SignOutButtonProps = {
  /** Button label. Default: "Sign out". */
  label?: string;
  /** Optional redirect path after logout. When not set, uses logoutRedirectPath from config or "/". */
  redirectTo?: string;
  /** Class name for the button. */
  className?: string;
};

const DEFAULT_LABEL = "Sign out";
const DEFAULT_CLASS =
  "inline-flex items-center justify-center px-4 py-2 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors";

/**
 * Renders a button that calls logout() then redirects. Use in nav, profile page, or sidebar.
 * Customize with label and className; optional redirectTo overrides config.
 */
export default function SignOutButton({
  label = DEFAULT_LABEL,
  redirectTo,
  className = DEFAULT_CLASS,
}: SignOutButtonProps) {
  const router = useRouter();
  const { logout, isSignedIn, isLoading } = useAuth();

  const handleClick = async () => {
    await logout();
    if (typeof window === "undefined") return;
    const config = getLogeralAuthConfig();
    const path =
      redirectTo ??
      config.logoutRedirectPath ??
      ((config.signInPath ?? "/").replace(/\/$/, "") || "/");
    router.push(path);
  };

  if (!isSignedIn) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      className={className}
    >
      {label}
    </button>
  );
}
