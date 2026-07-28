import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  clearSession,
  getCurrentUser,
  login as apiLogin,
  register as apiRegister,
  type CurrentUser,
  type LoginPayload,
  type RegisterPayload,
} from "./api";

interface AuthValue {
  user: CurrentUser | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<CurrentUser>;
  register: (payload: RegisterPayload) => Promise<CurrentUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      loading,
      login: async (payload) => {
        const nextUser = await apiLogin(payload);
        setUser(nextUser);
        return nextUser;
      },
      register: async (payload) => {
        const nextUser = await apiRegister(payload);
        setUser(nextUser);
        return nextUser;
      },
      logout: () => {
        clearSession();
        setUser(null);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
