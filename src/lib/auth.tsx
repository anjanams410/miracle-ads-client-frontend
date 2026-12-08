"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, type User } from "./api";

const KEY = "classifieds_token";

type AuthState = {
  user: User | null;
  token: string | null;
  ready: boolean;
  setSession: (token: string, user: User) => void;
  logout: () => void;
};

const Ctx = createContext<AuthState>({
  user: null, token: null, ready: false, setSession: () => {}, logout: () => {},
});

function readToken(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = readToken();
    if (!t) {
      setReady(true);
      return;
    }
    api<User>("/auth/me", { token: t })
      .then((u) => {
        setToken(t);
        setUser(u);
      })
      .catch(() => {
        try { localStorage.removeItem(KEY); } catch {}
      })
      .finally(() => setReady(true));
  }, []);

  const setSession = useCallback((t: string, u: User) => {
    try { localStorage.setItem(KEY, t); } catch {}
    setToken(t);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setToken(null);
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, token, ready, setSession, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
