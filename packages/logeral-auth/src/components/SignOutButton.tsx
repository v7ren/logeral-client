"use client";

import React from "react";
import { useAuth } from "../client";
import { getLogeralAuthConfig } from "../config";

export type SignOutButtonProps = {
  /** Button label. Default: "Sign out". */
  label?: string;
  /** Optional redirect path after logout. When not set, uses logoutRedirectPath, then signInPath, from the config. */
  redirectTo?: string;
  /** Class name for the button. */
  className?: string;
};

const DEFAULT_LABEL = "Sign out";
const DEFAULT_CLASS =
  "inline-flex items-center justify-center px-4 py-2 rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors";

/** Signs out and redirects. Renders nothing when signed out. */
export default function SignOutButton({
  label = DEFAULT_LABEL,
  redirectTo,
  className = DEFAULT_CLASS,
}: SignOutButtonProps) {
  const { logout, isSignedIn, isLoading } = useAuth();

  const handleClick = () => {
    const { logoutRedirectPath, signInPath } = getLogeralAuthConfig();
    logout(redirectTo ?? logoutRedirectPath ?? signInPath);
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
