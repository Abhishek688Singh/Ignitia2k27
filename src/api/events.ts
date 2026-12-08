import apiClient from "./client";
import type { Event, EventFilters, RegisteredEvent } from "../types";

export const getEvents = async (filters?: EventFilters): Promise<Event[]> => {
  const params: Record<string, string | number> = {};

  if (filters?.type && filters.type !== "all") {
    params.type = filters.type;
  }
  if (filters?.day && filters.day !== "all") {
    params.day = filters.day;
  }

  const { data } = await apiClient.get<Event[]>("/events", { params });
  return data;
};

export const registerForEvent = async (eventId: string) => {
  const { data } = await apiClient.post(`/events/${eventId}/register`);
  return data;
};

export const getMyRegisteredEvents = async (): Promise<RegisteredEvent[]> => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: RegisteredEvent[];
  }>("/events/my-registrations");
  return data.data;
};
