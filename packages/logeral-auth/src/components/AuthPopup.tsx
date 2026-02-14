"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Mail, Lock, ArrowRight, Github, Loader2, User, X } from "lucide-react";
import { getLogeralAuthConfig } from "../config";
import type { Theme, Mode } from "./types";

const AUTH_BASE =
  typeof process !== "undefined" && process.env?.NEXT_PUBLIC_AUTH_BASE_URL
    ? process.env.NEXT_PUBLIC_AUTH_BASE_URL
    : "https://3001.v7ren.com";

export type AuthPopupProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  authBaseUrl?: string;
  redirectTo?: string;
  /** When set, Google button goes here instead of authBaseUrl/auth/google (use for platform-hosted: client's own Google keys). */
  googleSignInUrl?: string;
  defaultTheme?: Theme;
  allowEmailPassword?: boolean;
  /** When set, called after successful login instead of redirecting (e.g. for in-place overlay to reload). */
  onLoginSuccess?: () => void;
  /** Sign in submit button label. Default: "Sign In". */
  signInButtonLabel?: string;
  /** Register submit button label. Default: "Register". */
  registerButtonLabel?: string;
  /** Label between email form and social buttons. Default: "or continue with". */
  orContinueWithLabel?: string;
  /** Show Google button. Default: true. */
  showGoogle?: boolean;
  /** Optional title at top of modal (e.g. "Sign in to continue"). */
  title?: string;
  /** When set, show "Sign in to {appName}" as title (used when title is not set). */
  appName?: string;
  /** When set, show logo image at top of modal (height 32px). */
  logoUrl?: string;
};

export default function AuthPopup(props: AuthPopupProps) {
  const config = typeof window !== "undefined" ? getLogeralAuthConfig() : null;
  const {
    open,
    onOpenChange,
    authBaseUrl = AUTH_BASE,
    redirectTo = "/",
    googleSignInUrl,
    defaultTheme,
    allowEmailPassword = false,
    onLoginSuccess,
    signInButtonLabel = "Sign In",
    registerButtonLabel = "Register",
    orContinueWithLabel = "or continue with",
    showGoogle = true,
    title: titleProp,
    appName,
    logoUrl,
  } = props;

  const defaultThemeResolved = defaultTheme ?? config?.defaultAuthPopupTheme ?? "dark";
  const [theme, setTheme] = useState<Theme>(defaultThemeResolved);
  const title = titleProp ?? (appName ?? config?.authPopupAppName ? `Sign in to ${appName ?? config?.authPopupAppName}` : undefined);
  const logo = logoUrl ?? config?.authPopupLogoUrl;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" aria-modal="true" role="dialog">
      <div
        className="absolute inset-0 bg-black/60"
        aria-hidden
        onClick={() => onOpenChange(false)}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none" aria-hidden>
        <div
          className={`relative w-full max-w-[420px] overflow-hidden transition-colors duration-500 pointer-events-auto ${
            theme === "dark" ? "bg-zinc-950" : "bg-zinc-50"
          }`}
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(${theme === "dark" ? "#333" : "#cbd5e1"} 1px, transparent 1px), linear-gradient(90deg, ${
                theme === "dark" ? "#333" : "#cbd5e1"
              } 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />
          <button
            onClick={() => onOpenChange(false)}
            className={`absolute top-3 right-3 z-20 p-2 rounded-full transition-colors ${
              theme === "dark"
                ? "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50"
                : "text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/50"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
          <div className="relative p-4">
            {(logo || title) && (
              <div className="flex flex-col items-center gap-2 mb-4">
                {logo && (
                  <img src={logo} alt="" className="h-8 w-auto object-contain" />
                )}
                {title && (
                  <h2 className={`text-sm font-medium ${theme === "dark" ? "text-zinc-200" : "text-zinc-900"}`}>
                    {title}
                  </h2>
                )}
              </div>
            )}
            <AnimatedLoginForm
              theme={theme}
              authBaseUrl={authBaseUrl}
              redirectTo={redirectTo}
              googleSignInUrl={googleSignInUrl}
              allowEmailPassword={allowEmailPassword}
              onDone={() => onOpenChange(false)}
              onLoginSuccess={onLoginSuccess}
              signInButtonLabel={signInButtonLabel}
              registerButtonLabel={registerButtonLabel}
              orContinueWithLabel={orContinueWithLabel}
              showGoogle={showGoogle}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AnimatedLoginForm(props: {
  theme: Theme;
  authBaseUrl: string;
  redirectTo: string;
  googleSignInUrl?: string;
  allowEmailPassword: boolean;
  onDone: () => void;
  onLoginSuccess?: () => void;
  signInButtonLabel: string;
  registerButtonLabel: string;
  orContinueWithLabel: string;
  showGoogle: boolean;
}) {
  const {
    theme,
    authBaseUrl,
    redirectTo,
    googleSignInUrl,
    allowEmailPassword,
    onDone,
    onLoginSuccess,
    signInButtonLabel,
    registerButtonLabel,
    orContinueWithLabel,
    showGoogle,
  } = props;

  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<Mode>("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isLogin = mode === "login";
  const isDark = theme === "dark";

  useEffect(() => {
    setIsVisible(false);
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, [theme]);

  const styles = useMemo(
    () => ({
      lineColor: isDark ? "#52525b" : "#d4d4d8",
      glassBg: isDark ? "rgba(9, 9, 11, 0.9)" : "rgba(255, 255, 255, 0.8)",
      glassBorder: isDark ? "#3f3f46" : "#e4e4e7",
      textColor: isDark ? "text-zinc-200" : "text-zinc-900",
      subTextColor: isDark ? "text-zinc-500" : "text-zinc-400",
      inputBg: isDark ? "bg-zinc-900/50" : "bg-zinc-50",
      inputBorder: isDark ? "border-zinc-800" : "border-zinc-200",
      inputFocus: isDark ? "focus:border-zinc-500 focus:bg-zinc-900" : "focus:border-zinc-400 focus:bg-white",
      inputPlaceholder: isDark ? "placeholder:text-zinc-700" : "placeholder:text-zinc-400",
      iconColor: isDark
        ? "text-zinc-600 group-focus-within:text-zinc-300"
        : "text-zinc-400 group-focus-within:text-zinc-800",
      dividerColor: isDark ? "border-zinc-800" : "border-zinc-200",
      socialBtn: isDark
        ? "bg-zinc-900 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-600 text-zinc-300"
        : "bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 text-zinc-600 shadow-sm",
      primaryBtn: isDark
        ? "bg-zinc-100 text-zinc-950 hover:bg-white"
        : "bg-zinc-900 text-white hover:bg-black",
      linkText: isDark ? "text-zinc-300 hover:text-white" : "text-zinc-900 hover:text-black",
    }),
    [isDark]
  );

  const startGoogle = () => {
    if (googleSignInUrl) {
      const url = new URL(googleSignInUrl, typeof window !== "undefined" ? window.location.origin : "");
      url.searchParams.set("next", redirectTo);
      window.location.href = url.toString();
    } else {
      const url = new URL("/auth/google", authBaseUrl);
      url.searchParams.set("next", redirectTo);
      window.location.href = url.toString();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!allowEmailPassword) {
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 800));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const res = await fetch(`${authBaseUrl}${endpoint}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(isLogin ? {} : { name }),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Auth failed");
      }

      onDone();
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        window.location.href = redirectTo;
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Auth failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`relative w-full mx-auto philosophy-block ${isVisible ? "visible" : ""}`}>
      <style>{`
        .philosophy-block {
          opacity: 0;
          transform: scale(0.98);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }
        .philosophy-block.visible {
          opacity: 1;
          transform: scale(1);
        }
        .anim-hr {
          height: 1px;
          width: 0;
          margin: 0 auto;
          background: ${styles.lineColor};
          transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;
        }
        .philosophy-block.visible .anim-hr {
          width: 100%;
        }
        .anim-line {
          height: 0;
          width: 1px;
          margin: 0 auto;
          background: ${styles.lineColor};
          transition: height 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s;
        }
        .philosophy-block.visible .anim-line {
          height: 20px;
        }
        .anim-rect {
          position: absolute;
          inset: 0;
          border: 1px solid ${styles.glassBorder};
          background: ${styles.glassBg};
          backdrop-filter: blur(12px);
          clip-path: inset(0 0 100% 0);
          transition: clip-path 1s cubic-bezier(0.16, 1, 0.3, 1) 1.2s;
          z-index: -1;
          box-shadow: ${isDark ? "none" : "0 10px 40px -10px rgba(0,0,0,0.05)"};
        }
        .philosophy-block.visible .anim-rect {
          clip-path: inset(0 0 0 0);
        }
        .anim-content {
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.6s ease 2s, transform 0.6s ease 2s;
        }
        .philosophy-block.visible .anim-content {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      <div className="anim-rect" />
      <div className="px-6 py-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-full">
            <div className="anim-hr" />
            <div className="anim-line" />
          </div>
        </div>

        <div className="anim-content">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                !isLogin ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="space-y-1 pb-3">
                  <div className="relative group">
                    <User className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${styles.iconColor}`} />
                    <input
                      type="text"
                      className={`w-full ${styles.inputBg} border ${styles.inputBorder} ${styles.textColor} text-xs py-2.5 pl-9 pr-4 focus:outline-none ${styles.inputFocus} transition-all ${styles.inputPlaceholder}`}
                      placeholder="Full Name"
                      tabIndex={!isLogin ? 0 : -1}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="relative group">
              <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${styles.iconColor}`} />
              <input
                type="email"
                required
                className={`w-full ${styles.inputBg} border ${styles.inputBorder} ${styles.textColor} text-xs py-2.5 pl-9 pr-4 focus:outline-none ${styles.inputFocus} transition-all ${styles.inputPlaceholder}`}
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <div className="relative group">
                <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${styles.iconColor}`} />
                <input
                  type="password"
                  required
                  className={`w-full ${styles.inputBg} border ${styles.inputBorder} ${styles.textColor} text-xs py-2.5 pl-9 pr-4 focus:outline-none ${styles.inputFocus} transition-all ${styles.inputPlaceholder}`}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className={`grid transition-[grid-template-rows] duration-300 ${isLogin ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden flex justify-end pt-1">
                  <a
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className={`text-[9px] uppercase tracking-wider transition-colors ${
                      isDark ? "text-zinc-600 hover:text-zinc-400" : "text-zinc-500 hover:text-zinc-800"
                    }`}
                  >
                    Forgot?
                  </a>
                </div>
              </div>
            </div>

            {showGoogle && (
              <>
                <div className="relative flex items-center py-2">
                  <div className={`flex-grow border-t ${styles.dividerColor}`} />
                  <span className={`flex-shrink-0 mx-2 text-[9px] uppercase tracking-widest ${isDark ? "text-zinc-600" : "text-zinc-400"}`}>
                    {orContinueWithLabel}
                  </span>
                  <div className={`flex-grow border-t ${styles.dividerColor}`} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={startGoogle}
                    className={`flex items-center justify-center gap-2 py-2 px-4 border transition-all text-[10px] uppercase tracking-wider group ${styles.socialBtn}`}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    <span>Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => alert("GitHub OAuth not wired yet")}
                    className={`flex items-center justify-center gap-2 py-2 px-4 border transition-all text-[10px] uppercase tracking-wider group ${styles.socialBtn}`}
                  >
                    <Github className={`w-3.5 h-3.5 transition-colors ${isDark ? "text-zinc-500 group-hover:text-white" : "text-zinc-400 group-hover:text-zinc-600"}`} />
                    <span>Github</span>
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 text-[10px] uppercase tracking-[0.2em] font-bold active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2 ${styles.primaryBtn}`}
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  {isLogin ? signInButtonLabel : registerButtonLabel} <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-3">
            <p className={`text-[9px] uppercase tracking-wide ${styles.subTextColor}`}>
              {isLogin ? "No account? " : "Have an account? "}
              <button
                type="button"
                onClick={() => setMode(isLogin ? "register" : "login")}
                className={`font-semibold underline underline-offset-4 transition-colors uppercase ${styles.linkText} decoration-zinc-500`}
              >
                {isLogin ? "Create one" : "Sign In"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
