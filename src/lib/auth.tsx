"use client";

/**
 * Authentication layer — backed by the server API.
 *
 * Real authentication against Next.js API routes (/api/auth/register,
 * /api/auth/login, /api/auth/logout, /api/auth/me). Passwords are hashed
 * server-side (PBKDF2); sessions are HttpOnly JWT cookies set by the server,
 * so the browser never holds a session secret and can never decide on its own
 * whether a user is authenticated.
 *
 * Every consumer reads state through `useAuth()` — no component touches the
 * network or cookies directly.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { FIELD_MAX } from "./checkout";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  createdAt: string; // ISO
};

export type AuthStatus = "loading" | "authenticated" | "loggedOut";

export type SignInInput = { email: string; password: string };

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
};

export type AuthErrorCode = "invalidCredentials" | "emailInUse" | "network" | "unknown";

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

// ---------------------------------------------------------------------------
// Validation (shared by login + register + forgot password)
// ---------------------------------------------------------------------------

function requiredName(value: string, label: string, max: number): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > max) return `${label} must be under ${max} characters.`;
  if (!/^[A-Za-z][A-Za-z '-]*$/.test(trimmed)) return `${label} contains invalid characters.`;
  return undefined;
}

export function validateFirstName(firstName: string): string | undefined {
  return requiredName(firstName, "First name", FIELD_MAX.firstName);
}

export function validateLastName(lastName: string): string | undefined {
  return requiredName(lastName, "Last name", FIELD_MAX.lastName);
}

export const PASSWORD_MAX = 128;

export function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > PASSWORD_MAX) return `Password must be under ${PASSWORD_MAX} characters.`;
  return undefined;
}

export function validatePasswordConfirm(password: string, confirm: string): string | undefined {
  if (!confirm) return "Confirm your password.";
  if (password !== confirm) return "Passwords do not match.";
  return undefined;
}

// ---------------------------------------------------------------------------
// API client
// ---------------------------------------------------------------------------

async function toAuthError(res: Response, fallbackCode: AuthErrorCode): Promise<AuthError> {
  let message = "Something went wrong. Please try again.";
  try {
    const data = (await res.json()) as { error?: string };
    if (data.error) message = data.error;
  } catch {
    // keep default
  }
  if (res.status === 401) return new AuthError("invalidCredentials", message);
  if (res.status === 409) return new AuthError("emailInUse", message);
  if (fallbackCode === "network") return new AuthError("network", message);
  return new AuthError("unknown", message);
}

async function request<T>(path: string, init?: RequestInit, fallbackCode: AuthErrorCode = "unknown"): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new AuthError("network", "Network error. Please check your connection.");
  }
  if (res.status === 401 || res.status === 409) {
    throw await toAuthError(res, fallbackCode);
  }
  if (!res.ok) {
    throw await toAuthError(res, fallbackCode);
  }
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  busy: boolean;
  signIn: (input: SignInInput) => Promise<User>;
  signOut: () => Promise<void>;
  register: (input: RegisterInput) => Promise<User>;
  requestPasswordReset: (email: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await request<{ user: User | null }>("/api/auth/me", { method: "GET" }, "unknown");
      if (data.user) {
        setUser(data.user);
        setStatus("authenticated");
      } else {
        setUser(null);
        setStatus("loggedOut");
      }
    } catch {
      setUser(null);
      setStatus("loggedOut");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const id = requestAnimationFrame(() => {
      if (cancelled) return;
      void refresh();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [refresh]);

  const signIn = useCallback(async (input: SignInInput): Promise<User> => {
    setBusy(true);
    try {
      const data = await request<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(input),
      });
      setUser(data.user);
      setStatus("authenticated");
      return data.user;
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setBusy(true);
    try {
      await request<void>("/api/auth/logout", { method: "POST" }, "unknown");
    } catch {
      // Even if the server call fails, drop local state; a subsequent server
      // session check will reflect the true (logged-out) state.
    } finally {
      setUser(null);
      setStatus("loggedOut");
      setBusy(false);
    }
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<User> => {
    setBusy(true);
    try {
      const data = await request<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
      setUser(data.user);
      setStatus("authenticated");
      return data.user;
    } finally {
      setBusy(false);
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<void> => {
    // A real reset flow will call a dedicated endpoint / email service.
    // For now this mirrors the previous behaviour: nothing is actually sent.
    void email;
    await new Promise((r) => setTimeout(r, 400));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, busy, signIn, signOut, register, requestPasswordReset, refresh }),
    [status, user, busy, signIn, signOut, register, requestPasswordReset, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>.");
  return ctx;
}
