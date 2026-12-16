#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const handler = (name) => `export { GET } from "logeral-auth/next-handlers/${name}";\n`;

const CONFIG = `import { createLogeralAuthConfig } from "logeral-auth/server";

export const logeralAuthConfig = createLogeralAuthConfig({
  // Keep the matcher in middleware.ts in sync.
  protectedPaths: ["/profile"],
  defaultRedirectAfterLogin: "/profile",
  googleSignInUrl: "/api/auth/google",
});
`;

const MIDDLEWARE = `import { createAuthMiddleware } from "logeral-auth/server";
import { logeralAuthConfig } from "./logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

// Next.js reads this at build time, so it cannot be computed from protectedPaths.
export const config = {
  matcher: ["/profile/:path*"],
};
`;

function init() {
  const root = process.cwd();
  if (!fs.existsSync(path.join(root, "package.json"))) {
    console.error("Run this in the root folder of your Next.js app.");
    process.exit(1);
  }
  // Next.js uses src/app only when there is no top-level app folder.
  const base = !fs.existsSync(path.join(root, "app")) && fs.existsSync(path.join(root, "src")) ? "src" : ".";
  const files = {
    "app/api/auth/google/route.ts": handler("google"),
    "app/api/auth/callback/google/route.ts": handler("google-callback"),
    "app/api/auth/session-callback/route.ts": handler("session-callback"),
    "logeral-auth.config.ts": CONFIG,
    "middleware.ts": MIDDLEWARE,
  };
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, base, name);
    const shown = path.relative(root, file);
    if (fs.existsSync(file)) {
      console.log(`skipped ${shown} (already exists)`);
      continue;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    console.log(`created ${shown}`);
  }
}

if (process.argv[2] === "init") {
  init();
} else {
  console.log("Usage: logeral-auth init\n\nAdds the auth routes, config and middleware to a Next.js app.");
}
