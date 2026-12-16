"use client";

import React, { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { authRequest } from "../client";
import { getAuthBaseUrl, getLogeralAuthConfig } from "../config";
import { safeNext } from "../safe-next";

export type AuthPopupProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Path to open after login. Anything that is not a path on this site becomes "/". */
  redirectTo?: string;
  /** Show the email and password form. Default: false. */
  allowEmailPassword?: boolean;
  /** Show the Google button. Default: true. */
  showGoogle?: boolean;
  /** Called after an email login instead of going to redirectTo. */
  onLoginSuccess?: () => void;
  defaultTheme?: "dark" | "light";
  title?: string;
  /** Used for the title "Sign in to {appName}" when title is not set. */
  appName?: string;
  logoUrl?: string;
  signInButtonLabel?: string;
  registerButtonLabel?: string;
  orContinueWithLabel?: string;
};

const THEMES = {
  dark: {
    panel: "bg-zinc-950 text-zinc-100 border-zinc-800",
    input: "bg-zinc-900 border-zinc-700",
    primary: "bg-zinc-100 text-zinc-950 hover:bg-white",
    secondary: "border-zinc-700 hover:bg-zinc-900",
    muted: "text-zinc-400",
    error: "text-red-400",
  },
  light: {
    panel: "bg-white text-zinc-900 border-zinc-200",
    input: "bg-white border-zinc-300",
    primary: "bg-zinc-900 text-white hover:bg-zinc-700",
    secondary: "border-zinc-300 hover:bg-zinc-100",
    muted: "text-zinc-600",
    error: "text-red-700",
  },
};

export default function AuthPopup({ open, ...props }: AuthPopupProps) {
  // Mounted only while open, so every opening starts with an empty form.
  return open ? <Popup {...props} /> : null;
}

function Popup({
  onOpenChange,
  redirectTo,
  allowEmailPassword = false,
  showGoogle = true,
  onLoginSuccess,
  defaultTheme,
  title,
  appName,
  logoUrl,
  signInButtonLabel = "Sign in",
  registerButtonLabel = "Create account",
  orContinueWithLabel = "or",
}: Omit<AuthPopupProps, "open">) {
  const config = getLogeralAuthConfig();
  const theme = THEMES[defaultTheme ?? config.defaultAuthPopupTheme ?? "dark"];
  const name = appName ?? config.authPopupAppName;
  const heading = title ?? (name ? `Sign in to ${name}` : "Sign in");
  const logo = logoUrl ?? config.authPopupLogoUrl;
  const next = safeNext(redirectTo);

  const id = useId();
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenChange]);

  const startGoogle = () => {
    const url = config.googleSignInUrl
      ? new URL(config.googleSignInUrl, window.location.origin)
      : new URL("/auth/google", getAuthBaseUrl());
    url.searchParams.set("next", next);
    if (!config.googleSignInUrl && config.publishableKey) url.searchParams.set("pk", config.publishableKey);
    window.location.assign(url);
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      await authRequest(registering ? "/auth/register" : "/auth/login", "POST", fields);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setBusy(false);
      return;
    }
    if (onLoginSuccess) onLoginSuccess();
    else window.location.assign(next);
  };

  const field = (fieldName: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block text-sm">
      {label}
      <input name={fieldName} className={`mt-1 w-full rounded-md border px-3 py-2 ${theme.input}`} {...props} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={() => onOpenChange(false)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={`relative w-full max-w-sm space-y-4 rounded-lg border p-6 ${theme.panel}`}
      >
        <button
          type="button"
          aria-label="Close"
          autoFocus={!allowEmailPassword}
          onClick={() => onOpenChange(false)}
          className={`absolute right-3 top-3 p-2 ${theme.muted}`}
        >
          <X className="h-4 w-4" />
        </button>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element -- next/image needs the host in the app's config
          <img src={logo} alt="" className="h-8 w-auto" />
        )}
        <h2 id={id} className="text-lg font-semibold">
          {heading}
        </h2>

        {allowEmailPassword && (
          <form onSubmit={submit} className="space-y-3">
            {registering && field("name", "Name", { autoComplete: "name" })}
            {field("email", "Email", { type: "email", required: true, autoComplete: "email", autoFocus: true })}
            {field("password", "Password", {
              type: "password",
              required: true,
              minLength: registering ? 8 : undefined,
              autoComplete: registering ? "new-password" : "current-password",
            })}
            {error && (
              <p role="alert" className={`text-sm ${theme.error}`}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className={`w-full rounded-md py-2 text-sm font-medium disabled:opacity-60 ${theme.primary}`}
            >
              {registering ? registerButtonLabel : signInButtonLabel}
            </button>
            <p className={`text-sm ${theme.muted}`}>
              {registering ? "Already have an account? " : "No account yet? "}
              <button
                type="button"
                className="underline"
                onClick={() => {
                  setRegistering(!registering);
                  setError("");
                }}
              >
                {registering ? signInButtonLabel : registerButtonLabel}
              </button>
            </p>
          </form>
        )}

        {allowEmailPassword && showGoogle && (
          <p className={`text-center text-sm ${theme.muted}`}>{orContinueWithLabel}</p>
        )}
        {showGoogle && (
          <button
            type="button"
            onClick={startGoogle}
            className={`flex w-full items-center justify-center gap-2 rounded-md border py-2 text-sm font-medium ${theme.secondary}`}
          >
            <GoogleIcon />
            Continue with Google
          </button>
        )}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
