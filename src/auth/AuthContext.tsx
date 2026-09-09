import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, setUnauthorizedHandler } from "@/api/client";
import { getToken, setToken } from "@/lib/secure";
import { registerPushToken, unregisterPushToken } from "@/lib/push";
import type { Me } from "@/api/types";

interface AuthState {
  user: Me | null;
  loading: boolean;
  signup: (i: { displayName: string; email: string; password: string }) => Promise<void>;
  login: (i: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (u: Me) => void;
}

const Ctx = createContext<AuthState | null>(null);

interface AuthResponse {
  user: Me;
  token: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        setUser(null);
        return;
      }
      const { user } = await api<{ user: Me | null }>("/auth/session");
      setUser(user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  // Register for push once we have a signed-in user.
  useEffect(() => {
    if (user) void registerPushToken();
  }, [user]);

  const finishAuth = useCallback(async (r: AuthResponse) => {
    await setToken(r.token);
    setUser(r.user);
  }, []);

  const signup = useCallback<AuthState["signup"]>(
    async (input) => {
      const r = await api<AuthResponse>("/auth/signup", {
        method: "POST",
        body: input,
        auth: false,
      });
      await finishAuth(r);
    },
    [finishAuth],
  );

  const login = useCallback<AuthState["login"]>(
    async (input) => {
      const r = await api<AuthResponse>("/auth/login", {
        method: "POST",
        body: input,
        auth: false,
      });
      await finishAuth(r);
    },
    [finishAuth],
  );

  const logout = useCallback<AuthState["logout"]>(async () => {
    await unregisterPushToken().catch(() => {});
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    await setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signup, login, logout, refresh, setUser }),
    [user, loading, signup, login, logout, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth outside <AuthProvider>");
  return ctx;
}
