import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "http://localhost:5001/api" : "");

if (!API_BASE_URL) {
  throw new Error("VITE_API_URL is required in environment variables");
}

// access token stays in memory; refresh token lives in httpOnly cookie
let accessToken: string | null = null;
let onAuthFailure: (() => void) | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const setOnAuthFailure = (cb: (() => void) | null) => {
  onAuthFailure = cb;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// separate instance so /auth/refresh never re-enters response interceptors
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const { data } = await refreshClient.post<{ accessToken: string }>("/auth/refresh");
    accessToken = data.accessToken;
    return accessToken;
  } catch {
    accessToken = null;
    return null;
  }
};

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    config.headers = headers;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const req = error.config as RetryConfig | undefined;
    const url = req?.url || "";
    const skipRefresh =
      !req ||
      error.response?.status !== 401 ||
      req._retry ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (skipRefresh) return Promise.reject(error);

    req._retry = true;
    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null;
    });

    const newToken = await refreshPromise;
    if (!newToken) {
      onAuthFailure?.();
      return Promise.reject(error);
    }

    const headers = AxiosHeaders.from(req.headers);
    headers.set("Authorization", `Bearer ${newToken}`);
    req.headers = headers;
    return apiClient(req);
  }
);

export default apiClient;
