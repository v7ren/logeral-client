"use client";

import { useState, useEffect, useCallback } from "react";
import { getAuthBaseUrl, getLogeralAuthConfig } from "./config";

export type User = {
  id: number;
  email: string;
  name: string;
  avatar_url: string;
  provider: string;
};

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
};

function normalizeUser(
  raw: {
    email?: string;
    name?: string;
    avatar_url?: string;
    provider?: string;
    id?: number;
  } | null
): User | null {
  if (!raw || !raw.email) return null;
  return {
    id: typeof raw.id === "number" ? raw.id : 0,
    email: raw.email,
    name: (raw.name ?? "").trim() || raw.email.split("@")[0],
    avatar_url: raw.avatar_url ?? "",
    provider: raw.provider ?? "password",
  };
}

function authHeaders(cookies?: string): HeadersInit {
  const headers: HeadersInit = {};
  if (cookies) (headers as Record<string, string>)["Cookie"] = cookies;
  const pk = getLogeralAuthConfig().publishableKey;
  if (pk && pk.startsWith("pk_")) (headers as Record<string, string>)["X-Logeral-Client-Id"] = pk;
  return headers;
}

/**
 * Fetch current user from Logeral auth backend (GET /auth/me).
 */
export async function getSession(cookies?: string): Promise<User | null> {
  try {
    const res = await fetch(`${getAuthBaseUrl()}/auth/me`, {
      credentials: "include",
      headers: authHeaders(cookies),
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      return normalizeUser(data?.user ?? null);
    }
    if (res.status === 401) return null;
    return null;
  } catch {
    return null;
  }
}

/**
 * React hook for auth state (user, loading, logout, updateProfile).
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    error: null,
  });

  const fetchUser = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const user = await getSession();
      setState({ user, isLoading: false, error: null });
      return user;
    } catch (err) {
      const error =
        err instanceof Error ? err : new Error("Failed to fetch session");
      setState({ user: null, isLoading: false, error });
      return null;
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const refetchIntervalMs = getLogeralAuthConfig().refetchInterval;
  useEffect(() => {
    if (refetchIntervalMs == null || refetchIntervalMs <= 0) return;
    const id = setInterval(fetchUser, refetchIntervalMs);
    return () => clearInterval(id);
  }, [fetchUser, refetchIntervalMs]);

  const logout = useCallback(async () => {
    try {
      await fetch(`${getAuthBaseUrl()}/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: authHeaders(),
      });
      setState({ user: null, isLoading: false, error: null });
      // If we're on a protected path, redirect to sign-in so we don't stay on a page that should require auth
      if (typeof window !== "undefined") {
        const config = getLogeralAuthConfig();
        const pathname = (window.location.pathname || "/").replace(/\/$/, "") || "/";
        const bases = (config.protectedPaths ?? []).map((p) => p.replace(/\/\*?$/, "").replace(/\/$/, "") || "/");
        const isProtected =
          bases.includes(pathname) || bases.some((base) => base !== "/" && pathname.startsWith(base + "/"));
        if (isProtected) {
          const signIn = (config.signInPath ?? "/").replace(/\/$/, "") || "/";
          window.location.href = signIn || "/";
          return;
        }
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err : new Error("Logout failed"),
      }));
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: { name?: string }) => {
      try {
        const res = await fetch(`${getAuthBaseUrl()}/auth/me`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(updates),
        });
        if (!res.ok) throw new Error("Update failed");
        const data = await res.json();
        const user = normalizeUser(data?.user ?? null);
        if (user) setState((prev) => ({ ...prev, user }));
        return user;
      } catch (err) {
        throw err instanceof Error ? err : new Error("Update failed");
      }
    },
    []
  );

  return {
    ...state,
    isSignedIn: !!state.user,
    refetch: fetchUser,
    logout,
    updateProfile,
  };
}

// ============== API KEY MANAGEMENT (optional – requires backend support) ==============

export type ApiKey = {
  id: number;
  name: string;
  last_used_at: number | null;
  created_at: number;
  revoked_at: number | null;
};

export type CreatedApiKey = ApiKey & { key: string };

export async function listApiKeys(): Promise<ApiKey[]> {
  const res = await fetch(`${getAuthBaseUrl()}/v1/api-keys`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to fetch API keys");
  const data = await res.json();
  return data.keys ?? [];
}

export async function createApiKey(name?: string): Promise<CreatedApiKey> {
  const res = await fetch(`${getAuthBaseUrl()}/v1/api-keys`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name?.trim() || undefined }),
  });
  if (!res.ok) throw new Error("Failed to create API key");
  return res.json();
}

export async function revokeApiKey(keyId: number): Promise<void> {
  const res = await fetch(`${getAuthBaseUrl()}/v1/api-keys/${keyId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to revoke API key");
}

export function useApiKeys() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchKeys = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listApiKeys();
      setKeys(data);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("Failed to fetch keys")
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(
    async (name?: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const newKey = await createApiKey(name);
        await fetchKeys();
        return newKey;
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error("Failed to create key");
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchKeys]
  );

  const revoke = useCallback(
    async (keyId: number) => {
      setIsLoading(true);
      setError(null);
      try {
        await revokeApiKey(keyId);
        await fetchKeys();
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error("Failed to revoke key");
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchKeys]
  );

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  return {
    keys,
    isLoading,
    error,
    createKey: create,
    revokeKey: revoke,
    refetch: fetchKeys,
  };
}
