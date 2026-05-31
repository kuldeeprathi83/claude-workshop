import axios from "axios";
import type { Permit, PermitStatus } from "../types/permit";

const client = axios.create({ baseURL: "/api" });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("sb-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const permitApi = {
  create: (data: { propertyAddress: string; plotAreaSqm: string; constructionType: string }) =>
    client.post<Permit>("/permits", data).then((r) => r.data),

  list: (params: { status?: PermitStatus; page?: number }) =>
    client.get<Permit[]>("/permits", { params }).then((r) => r.data),

  get: (id: string) =>
    client.get<Permit>(`/permits/${id}`).then((r) => r.data),

  submit: (id: string) =>
    client.post<Permit>(`/permits/${id}/submit`).then((r) => r.data),

  review: (id: string, decision: string, remarks?: string) =>
    client.post<Permit>(`/permits/${id}/review`, { decision, remarks }).then((r) => r.data),
};
