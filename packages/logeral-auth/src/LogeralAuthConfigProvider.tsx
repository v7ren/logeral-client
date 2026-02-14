"use client";

import { useEffect } from "react";
import type { LogeralAuthConfig } from "./config";
import { setLogeralAuthConfig } from "./config";

/**
 * Optional: wrap your app (e.g. in root layout) so client-side code uses the same config
 * as middleware (authBaseUrl, etc.). Pass the same config object you use in middleware.
 */
export function LogeralAuthConfigProvider({
  config,
  children,
}: {
  config: LogeralAuthConfig;
  children: React.ReactNode;
}) {
  useEffect(() => {
    setLogeralAuthConfig(config);
  }, [config]);
  return <>{children}</>;
}
