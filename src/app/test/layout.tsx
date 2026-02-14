"use client";

import { ProtectedRouteOverlay } from "logeral-auth";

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
