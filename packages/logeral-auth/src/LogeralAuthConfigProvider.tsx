"use client";

import { setLogeralAuthConfig, type LogeralAuthConfig } from "./config";

/** Put this in your root layout so the components use the same config as the middleware. */
export function LogeralAuthConfigProvider({
  config,
  children,
}: {
  config: LogeralAuthConfig;
  children: React.ReactNode;
}) {
  // Set while rendering, not in an effect: children read it on their first render.
  setLogeralAuthConfig(config);
  return <>{children}</>;
}
