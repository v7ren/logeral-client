"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useAuth } from "../client";
import { getAuthBaseUrl, getGeninAuthConfig } from "../config";

const AuthPopup = dynamic(() => import("./AuthPopup"), { ssr: false });

/**
 * Use when protectedRouteBehavior is "in-place". Wraps protected route content;
 * if the user is not signed in, shows the login overlay on top. After login the page
 * refreshes so they stay on the same URL. If they close the overlay without logging in,
 * they are sent to signInPath so a refresh shows the main page.
 */
export default function ProtectedRouteOverlay({
  children,
  allowEmailPassword = false,
}: {
  children: React.ReactNode;
  allowEmailPassword?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const authBaseUrl = getAuthBaseUrl();
  const { googleSignInUrl, signInPath = "/" } = getGeninAuthConfig();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) setOpen(true);
  }, [isLoading, user]);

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
      <div className="min-h-screen flex items-center justify-center">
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
        <AuthPopup
          open={open}
          onOpenChange={handleOpenChange}
          authBaseUrl={authBaseUrl}
          redirectTo={pathname || "/"}
          googleSignInUrl={googleSignInUrl}
          allowEmailPassword={allowEmailPassword}
          onLoginSuccess={handleLoginSuccess}
        />
      </>
    );
  }

  return <>{children}</>;
}
