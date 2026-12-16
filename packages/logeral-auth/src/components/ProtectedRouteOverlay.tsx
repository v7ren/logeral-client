"use client";

import React, { useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useAuth } from "../client";
import { getLogeralAuthConfig } from "../config";

const AuthPopup = dynamic(() => import("./AuthPopup"), { ssr: false });

export type ProtectedRouteOverlayProps = {
  children: React.ReactNode;
  allowEmailPassword?: boolean;
  /** Message shown above or inside the overlay (e.g. "Please sign in to view this page"). */
  message?: string;
  /** Class name for the loading spinner container. */
  loadingClassName?: string;
};

const DEFAULT_LOADING_CLASS = "min-h-screen flex items-center justify-center";

/**
 * Blurs its children and shows the login popup until the user signs in.
 *
 * This is only visual: the children are still sent to the browser, signed in or not.
 * Use protectedRouteBehavior "redirect" for anything that must stay private.
 */
export default function ProtectedRouteOverlay({
  children,
  allowEmailPassword = false,
  message,
  loadingClassName = DEFAULT_LOADING_CLASS,
}: ProtectedRouteOverlayProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { signInPath = "/" } = getLogeralAuthConfig();
  const [open, setOpen] = useState(true);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        const cleanPath = (signInPath || "/").replace(/\/$/, "") || "/";
        router.replace(cleanPath);
      }
    },
    [router, signInPath]
  );

  const handleLoginSuccess = useCallback(() => {
    setOpen(false);
    if (typeof window !== "undefined") window.location.reload();
  }, []);

  if (isLoading) {
    return (
      <div className={loadingClassName}>
        <div className="h-12 w-12 rounded-full border-2 border-zinc-300 border-t-zinc-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div
          className="min-h-screen blur-md brightness-90 pointer-events-none select-none"
          aria-hidden
        >
          {children}
        </div>
        {message && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-lg bg-zinc-900/90 text-zinc-100 text-sm shadow-lg max-w-md text-center">
            {message}
          </div>
        )}
        <AuthPopup
          open={open}
          onOpenChange={handleOpenChange}
          redirectTo={pathname || "/"}
          allowEmailPassword={allowEmailPassword}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  return <>{children}</>;
}
