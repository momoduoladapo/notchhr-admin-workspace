// ─── Authentication context ────────────────────────────────────────────────────
// Centralised session state. Wrap the application in <AuthProvider>.
// Components call useAuth() to read and update session state.
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { env } from "@/config/env";
import { registerUnauthorizedHandler } from "./apiClient";
import type { Session, SessionUser } from "@/types/auth";

// ── Context shape ─────────────────────────────────────────────────────────────

interface AuthContextValue {
  /** Null = not authenticated. */
  session: Session | null;
  /** True while the initial token check runs on mount. */
  isInitializing: boolean;
  /** Store a new session (after successful login). */
  login: (session: Session) => void;
  /** Clear the session (logout). */
  logout: () => void;
  /** Update session user fields (e.g. after profile edit). */
  updateUser: (patch: Partial<SessionUser>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // On mount: restore session from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(env.tokenKey);
      if (raw) {
        const stored = JSON.parse(raw) as Session;
        // Check expiry if present
        if (stored.expiresAt && new Date(stored.expiresAt) <= new Date()) {
          localStorage.removeItem(env.tokenKey);
        } else {
          setSession(stored);
        }
      }
    } catch {
      localStorage.removeItem(env.tokenKey);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  const login = useCallback((newSession: Session) => {
    localStorage.setItem(env.tokenKey, JSON.stringify(newSession));
    setSession(newSession);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(env.tokenKey);
    setSession(null);
  }, []);

  const updateUser = useCallback((patch: Partial<SessionUser>) => {
    setSession(prev => {
      if (!prev) return prev;
      const updated: Session = { ...prev, user: { ...prev.user, ...patch } };
      localStorage.setItem(env.tokenKey, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Register the 401 handler so the API client can trigger logout
  useEffect(() => {
    registerUnauthorizedHandler(() => {
      logout();
      window.location.replace("/auth/login");
    });
  }, [logout]);

  return (
    <AuthContext.Provider value={{ session, isInitializing, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
