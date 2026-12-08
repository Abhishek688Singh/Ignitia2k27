import apiClient from "./client";
import type { AuthResponse, User } from "../types";

export interface LoginPayload {
  student_id: string;
  password: string;
}

export interface RegisterPayload {
  student_id: string;
  password: string;
  student_name: string;
}

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
};

export const register = async (
  payload: RegisterPayload
): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>(
    "/auth/register",
    payload
  );
  return data;
};

export const refresh = async (): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>("/auth/refresh");
  return data;
};

export const logout = async (): Promise<void> => {
  await apiClient.post("/auth/logout");
};

export const me = async (): Promise<User> => {
  const { data } = await apiClient.get<{ success: boolean; user: User }>(
    "/auth/get-me"
  );
  return data.user;
};
