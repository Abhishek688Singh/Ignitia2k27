import apiClient from "./client";
import type { AuthResponse, User } from "../types";

export const login = async (payload: { student_id: string; password: string }) => {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
};

export const register = async (payload: {
  student_id: string;
  password: string;
  student_name: string;
}) => {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);
  return data;
};

export const refresh = async () => {
  const { data } = await apiClient.post<AuthResponse>("/auth/refresh");
  return data;
};

export const logout = async () => {
  await apiClient.post("/auth/logout");
};

export const me = async () => {
  const { data } = await apiClient.get<{ success: boolean; user: User }>("/auth/get-me");
  return data.user;
};
