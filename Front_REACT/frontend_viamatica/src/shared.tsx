import { useQuery } from "@tanstack/react-query";
import { get, token, errorText } from "./api";
import type { Profile } from "./types";
export function useProfile() {
  return useQuery({ queryKey: ["me"], queryFn: () => get<Profile>("/auth/me"), enabled: !!token(), refetchInterval: 60000 });
}
export function ErrorBox({ error }: { error: unknown }) {
  return error ? (
    <div role="alert" className="error">
      {errorText(error)}
    </div>
  ) : null;
}
