"use client";

import { useCallback, useEffect, useState } from "react";
import { appHeaders, getAuthBaseUrl, getLogeralAuthConfig } from "./config";
import { parseUser, type User } from "./user";

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
};

/** Call the backend with the session cookie. Throws with the backend's message on failure. */
export async function authRequest(path: string, method = "GET", body?: unknown): Promise<User | null> {
  const res = await fetch(`${getAuthBaseUrl()}${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: { ...appHeaders(), ...(body !== undefined && { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (method === "GET" && res.status === 401) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return parseUser(data);
}

/** Current user, or null when signed out. Throws when the backend cannot be reached. */
export function getSession(): Promise<User | null> {
  return authRequest("/auth/me");
}

const toError = (err: unknown) => (err instanceof Error ? err : new Error("Request failed"));

function isProtected(pathname: string): boolean {
  return getLogeralAuthConfig().protectedPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, isLoading: true, error: null });

  const refetch = useCallback(async () => {
    try {
      setState({ user: await getSession(), isLoading: false, error: null });
    } catch (err) {
      setState((prev) => ({ ...prev, isLoading: false, error: toError(err) }));
    }
  }, []);

  const { refetchInterval } = getLogeralAuthConfig();
  useEffect(() => {
    refetch();
    if (!refetchInterval) return;
    const id = setInterval(refetch, refetchInterval);
    return () => clearInterval(id);
  }, [refetch, refetchInterval]);

  /**
   * Sign out and load `redirectTo`. By default that is the current page, or signInPath when the page is protected.
   * It is a full page load, so nothing on the page keeps showing the old user.
   */
  const logout = useCallback(async (redirectTo?: string) => {
    try {
      await authRequest("/auth/logout", "POST");
    } catch (err) {
      setState((prev) => ({ ...prev, error: toError(err) }));
      return;
    }
    const { pathname } = window.location;
    window.location.assign(redirectTo ?? (isProtected(pathname) ? (getLogeralAuthConfig().signInPath ?? "/") : pathname));
  }, []);

  const updateProfile = useCallback(async (updates: { name: string }) => {
    const user = await authRequest("/auth/me", "PATCH", updates);
    setState((prev) => ({ ...prev, user }));
    return user;
  }, []);

  return { ...state, isSignedIn: !!state.user, refetch, logout, updateProfile };
}
