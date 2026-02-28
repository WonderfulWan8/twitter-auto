import axios from "axios";
import type { AppSettings, PostLog, Schedule } from "../types";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

const http = axios.create({ baseURL, timeout: 15000 });

export const api = {
  getSettings: async () => (await http.get<AppSettings>("/settings")).data,
  saveSettings: async (payload: AppSettings) => (await http.put<AppSettings>("/settings", payload)).data,
  getSchedules: async () => (await http.get<Schedule[]>("/schedules")).data,
  createSchedule: async (payload: Omit<Schedule, "id" | "createdAt" | "updatedAt">) =>
    (await http.post<Schedule>("/schedules", payload)).data,
  updateSchedule: async (id: string, payload: Omit<Schedule, "id" | "createdAt" | "updatedAt">) =>
    (await http.put<Schedule>(`/schedules/${id}`, payload)).data,
  deleteSchedule: async (id: string) => {
    await http.delete(`/schedules/${id}`);
  },
  runNow: async (id: string) => (await http.post(`/schedules/${id}/run-now`)).data,
  getLogs: async (limit = 50) => (await http.get<PostLog[]>(`/logs?limit=${limit}`)).data
};
