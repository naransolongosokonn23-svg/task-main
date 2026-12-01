import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api, { TOKEN_KEY } from "../api/client";

export type Role = "ADMIN" | "USER";
export type AuthUser = { id: number; name: string; email: string; role: Role };

type AuthCtx = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>(null!);
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Huudas shinechleh (refresh) uyd token-oor /auth/me-ees dahin unshina
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get<AuthUser>("/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ accessToken: string; user: AuthUser }>("/auth/login", { email, password });
    localStorage.setItem(TOKEN_KEY, res.data.accessToken);
    setUser(res.data.user);
  };

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    await api.post("/auth/register", { name, email, password, confirmPassword });
    await login(email, password); // burtguulsnii daraa shuud nevtruulne
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY); // client medeelliig tseverlene
    setUser(null);
  };

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}