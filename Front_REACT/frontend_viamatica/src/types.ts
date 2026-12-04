export interface Person {
  id: number;
  first_name: string;
  middle_name: string | null;
  first_last_name: string;
  second_last_name: string;
  identification: string;
  birth_date: string | null;
}
export interface Role {
  id: number;
  code: string;
  name: string;
  active: boolean | number;
}
export interface User {
  id: number;
  person_id: number;
  username: string;
  email: string;
  status: "ACTIVE" | "BLOCKED" | "INACTIVE";
  person?: Person;
  roles?: Role[];
}
export interface Session {
  started_at: string;
  expires_at: string;
  ended_at: string | null;
}
export interface Profile {
  user: User;
  last_session: Session | null;
  failed_attempts: number;
}
export interface LoginResponse {
  token: string;
  expires_at: string;
  user: User;
}
export interface Menu {
  id: number;
  name: string;
  path: string;
  sort_order: number;
}
export interface Page<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}
export interface Dashboard {
  accounts: number;
  blocked: number;
  active_sessions: number;
  failed_attempts: number;
}
export interface ImportRow {
  line: number;
  ok: boolean;
  identification?: string | null;
  username?: string | null;
  message?: string;
}

export interface ImportResponse {
  total: number;
  success: number;
  failed: number;
  rows: ImportRow[];
}
export interface ApiError {
  message?: string;
  errors?: Record<string, string[]>;
}
export const isAdmin = (u?: User) => !!u?.roles?.some((r) => r.code === "ADMIN" && r.active);
