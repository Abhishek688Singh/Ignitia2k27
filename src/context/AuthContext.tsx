import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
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
  register: (
    student_id: string,
    password: string,
    student_name: string
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [accessTokenState, setAccessTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const applyAuth = useCallback((token: string | null, nextUser: User | null) => {
    setAccessToken(token);
    setAccessTokenState(token);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    setOnAuthFailure(() => {
      applyAuth(null, null);
      navigate("/login");
    });
    return () => setOnAuthFailure(null);
  }, [applyAuth, navigate]);

  // Attempt silent session restore from httpOnly refreshToken cookie on mount
  useEffect(() => {
    let active = true;
    authApi
      .refresh()
      .then((res) => {
        if (active) {
          applyAuth(res.accessToken, res.user);
        }
      })
      .catch(() => {
        if (active) {
          applyAuth(null, null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [applyAuth]);

  const login = useCallback(
    async (student_id: string, password: string) => {
      const res = await authApi.login({ student_id, password });
      applyAuth(res.accessToken, res.user);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (student_id: string, password: string, student_name: string) => {
      const res = await authApi.register({
        student_id,
        password,
        student_name,
      });
      applyAuth(res.accessToken, res.user);
    },
    [applyAuth]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      applyAuth(null, null);
    }
  }, [applyAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken: accessTokenState,
        isAuthenticated: Boolean(accessTokenState && user),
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

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
