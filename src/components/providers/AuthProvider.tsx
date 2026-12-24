"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import { authClient, fetchJwtToken } from "@/lib/auth";
import type { UserRole } from "@/types";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isSellerApproved: boolean;
  sellerStatus: string;
  isBanned: boolean;
  profileImage?: string | null;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
};

type RawAuthUser = Partial<AuthUser> & { _id?: string };

function normalizeAuthUser(raw: RawAuthUser): AuthUser {
  return {
    ...(raw as AuthUser),
    id: raw.id ?? raw._id ?? "",
  };
}

type AuthPayload = {
  token?: string;
  user: RawAuthUser;
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: "user" | "seller";
  profileImage?: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const stored = getStoredToken();
      const token = stored ?? (await fetchJwtToken());
      if (!token) {
        setUser(null);
        setToken(null);
        return;
      }
      if (token !== stored) setStoredToken(token);

      const res = await apiFetch<RawAuthUser>("/users/me", { token });
      setUser(normalizeAuthUser(res.data));
      setToken(token);
    } catch {
      // Stored token may be expired — try issuing a fresh JWT from the session cookie.
      try {
        const fresh = await fetchJwtToken();
        if (fresh) {
          setStoredToken(fresh);
          const res = await apiFetch<RawAuthUser>("/users/me", { token: fresh });
          setUser(normalizeAuthUser(res.data));
          setToken(fresh);
          return;
        }
      } catch {
        // Fall through to clearing auth state
      }
      setStoredToken(null);
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<AuthPayload>("/auth/login", {
      method: "POST",
      body: { email, password },
      token: null,
    });

    const jwt = res.data.token ?? (await fetchJwtToken());
    setStoredToken(jwt ?? null);
    setToken(jwt ?? null);
    const normalizedUser = normalizeAuthUser(res.data.user);
    setUser(normalizedUser);
    return normalizedUser;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await apiFetch<AuthPayload>("/auth/register", {
      method: "POST",
      body: input,
      token: null,
    });

    const jwt = res.data.token ?? (await fetchJwtToken());
    setStoredToken(jwt ?? null);
    setToken(jwt ?? null);
    const normalizedUser = normalizeAuthUser(res.data.user);
    setUser(normalizedUser);
    return normalizedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Ignore network errors when clearing local session
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}
