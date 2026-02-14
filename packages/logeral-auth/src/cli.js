#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROUTES = [
  {
    dir: ["api", "auth", "google"],
    file: "route.ts",
    content: `/**
 * Logeral: Google OAuth start (BYOK or redirect to backend for Hosted).
 * Env: GOOGLE_CLIENT_ID, GOOGLE_CALLBACK_URL for BYOK; or leave unset for Hosted.
 */
export { GET } from "logeral-auth/next-handlers/google";
`,
  },
  {
    dir: ["api", "auth", "callback", "google"],
    file: "route.ts",
    content: `/**
 * Logeral: BYOK Google OAuth callback. Exchanges code, signs token, redirects to backend verified-login.
 * Env: GOOGLE_*, LOGERAL_VERIFIED_LOGIN_SECRET, NEXT_PUBLIC_AUTH_BASE_URL
 */
export { GET } from "logeral-auth/next-handlers/google-callback";
`,
  },
  {
    dir: ["api", "auth", "session-callback"],
    file: "route.ts",
    content: `/**
 * Logeral: post-login redirect from backend (sets cookie, then redirects to app).
 */
export { GET } from "logeral-auth/next-handlers/session-callback";
`,
  },
];

function findAppRoot(cwd) {
  let dir = cwd;
  for (let i = 0; i < 10; i++) {
    if (!dir || dir === path.dirname(dir)) break;
    const hasPkg = fs.existsSync(path.join(dir, "package.json"));
    const hasNext =
      fs.existsSync(path.join(dir, "next.config.js")) ||
      fs.existsSync(path.join(dir, "next.config.ts")) ||
      fs.existsSync(path.join(dir, "next.config.mjs"));
    if (hasPkg && hasNext) return dir;
    dir = path.dirname(dir);
  }
  return cwd;
}

function resolveAppDir(root) {
  const srcApp = path.join(root, "src", "app");
  const app = path.join(root, "app");
  if (fs.existsSync(srcApp)) return srcApp;
  if (fs.existsSync(app)) return app;
  return srcApp;
}

function resolveConfigDir(root) {
  const srcApp = path.join(root, "src", "app");
  const app = path.join(root, "app");
  if (fs.existsSync(srcApp)) return path.join(root, "src");
  return root;
}

const LOGERAL_AUTH_CONFIG_TS = `/**
 * Logeral auth config: auth backend URL, protected routes, and sign-in redirect.
 * Set NEXT_PUBLIC_AUTH_BASE_URL, LOGERAL_PUBLISHABLE_KEY in .env.
 * When you change protectedPaths, update middleware.ts config.matcher (use getMiddlewareMatcher(logeralAuthConfig.protectedPaths)).
 */
import { createLogeralAuthConfig } from "logeral-auth";

export const logeralAuthConfig = createLogeralAuthConfig({
  authBaseUrl: process.env.NEXT_PUBLIC_AUTH_BASE_URL,
  protectedPaths: ["/test"],
  signInPath: "/",
  nextParam: "next",
  defaultRedirectAfterLogin: "/profile",
  protectedRouteBehavior: "in-place",
  googleSignInUrl: "/api/auth/google",
});
`;

const MIDDLEWARE_TS = `import { createAuthMiddleware, getMiddlewareMatcher } from "logeral-auth/server";
import { logeralAuthConfig } from "./logeral-auth.config";

export const middleware = createAuthMiddleware(logeralAuthConfig);

export const config = {
  matcher: getMiddlewareMatcher(logeralAuthConfig.protectedPaths),
};
`;

function init() {
  const root = findAppRoot(process.cwd());
  const appDir = resolveAppDir(root);
  const configDir = resolveConfigDir(root);

  console.log("Logeral init: adding API routes and config to", path.relative(root, appDir) || "app");

  for (const route of ROUTES) {
    const dirPath = path.join(appDir, ...route.dir);
    const filePath = path.join(dirPath, route.file);
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(filePath, route.content.trimEnd() + "\n", "utf8");
    console.log("  +", path.relative(root, filePath));
  }

  const configPath = path.join(configDir, "logeral-auth.config.ts");
  fs.mkdirSync(configDir, { recursive: true });
  fs.writeFileSync(configPath, LOGERAL_AUTH_CONFIG_TS.trimEnd() + "\n", "utf8");
  console.log("  +", path.relative(root, configPath));

  const middlewarePath = path.join(configDir, "middleware.ts");
  fs.writeFileSync(middlewarePath, MIDDLEWARE_TS.trimEnd() + "\n", "utf8");
  console.log("  +", path.relative(root, middlewarePath));

  console.log("\nDone. Set NEXT_PUBLIC_AUTH_BASE_URL and LOGERAL_PUBLISHABLE_KEY in .env. Edit logeral-auth.config.ts to change protectedPaths.");
}

const cmd = process.argv[2];
if (cmd === "init") {
  init();
} else {
  console.log("Usage: npx logeral-auth init");
  console.log("  Creates app/api/auth route files, logeral-auth.config.ts, and middleware.ts.");
  process.exit(cmd === "--help" || cmd === "-h" ? 0 : 1);
}
