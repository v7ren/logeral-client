"use client";

import { ProtectedRouteOverlay } from "genin-auth";

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRouteOverlay allowEmailPassword>
      {children}
    </ProtectedRouteOverlay>
  );
}
