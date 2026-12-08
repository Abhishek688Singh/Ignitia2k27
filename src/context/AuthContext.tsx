import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/auth";
import { setAccessToken, setOnAuthFailure } from "../api/client";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (student_id: string, password: string) => Promise<void>;
  register: (student_id: string, password: string, student_name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setSession = (nextToken: string | null, nextUser: User | null) => {
    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  useEffect(() => {
    setOnAuthFailure(() => {
      setSession(null, null);
      navigate("/login");
    });
    return () => setOnAuthFailure(null);
  }, [navigate]);

  useEffect(() => {
    let active = true;
    authApi
      .refresh()
      .then((res) => active && setSession(res.accessToken, res.user))
      .catch(() => active && setSession(null, null))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const login = async (student_id: string, password: string) => {
    const res = await authApi.login({ student_id, password });
    setSession(res.accessToken, res.user);
  };

  const register = async (student_id: string, password: string, student_name: string) => {
    const res = await authApi.register({ student_id, password, student_name });
    setSession(res.accessToken, res.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setSession(null, null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken: token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
