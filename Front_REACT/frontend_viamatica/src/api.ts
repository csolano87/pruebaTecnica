import axios from "axios";
import type { ApiError } from "./types";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api", headers: { Accept: "application/json" } });
export const token = () => sessionStorage.getItem("token");
export function clearSession() {
  sessionStorage.removeItem("token");
  window.dispatchEvent(new Event("session-ended"));
}
api.interceptors.request.use((c) => {
  if (token()) c.headers.Authorization = `Bearer ${token()}`;
  return c;
});
api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && token() && !e.config?.url?.includes("/auth/login")) clearSession();
    return Promise.reject(e);
  },
);
export function errorText(e: unknown) {
  if (axios.isAxiosError<ApiError>(e)) {
    const d = e.response?.data;
    return d?.errors ? Object.values(d.errors).flat().join(" · ") : d?.message || e.message;
  }
  return e instanceof Error ? e.message : "Error inesperado";
}
export async function get<T>(url: string, params?: object): Promise<T> {
  return (await api.get<T>(url, { params })).data;
}
