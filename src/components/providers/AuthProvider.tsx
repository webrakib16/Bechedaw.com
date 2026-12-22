"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { API_URL, apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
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

type AuthPayload = {
  token?: string;
  user: AuthUser;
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
      const res = await apiFetch<AuthUser>("/users/me", { token: stored });
      setUser(res.data);
      setToken(stored);
    } catch {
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

    if (res.data.token) {
      setStoredToken(res.data.token);
      setToken(res.data.token);
    }
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await apiFetch<AuthPayload>("/auth/register", {
      method: "POST",
      body: input,
      token: null,
    });

    if (res.data.token) {
      setStoredToken(res.data.token);
      setToken(res.data.token);
    }
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_URL}/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      });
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
