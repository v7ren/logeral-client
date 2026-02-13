"use client";

import { useEffect } from "react";
import type { GeninAuthConfig } from "./config";
import { setGeninAuthConfig } from "./config";

/**
 * Optional: wrap your app (e.g. in root layout) so client-side code uses the same config
 * as middleware (authBaseUrl, etc.). Pass the same config object you use in middleware.
 */
export function GeninAuthConfigProvider({
  config,
  children,
}: {
  config: GeninAuthConfig;
  children: React.ReactNode;
}) {
  useEffect(() => {
    setGeninAuthConfig(config);
  }, [config]);
  return <>{children}</>;
}
