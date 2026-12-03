import { createContext, useContext, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getQueryFn, queryClient } from "@/lib/queryClient";

export type User = { id: string; name: string; email: string };

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (input: { email: string; password: string }) => Promise<User>;
  signup: (input: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const ME_KEY = ["/api/auth/me"];

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data as T;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isLoading } = useQuery<{ user: User } | null>({
    queryKey: ME_KEY,
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const onAuthed = (user: User) => {
    // Drop any progress cached for a previous account before showing this one.
    queryClient.removeQueries({ queryKey: ["/api/progress"] });
    queryClient.setQueryData(ME_KEY, { user });
  };

  const loginMutation = useMutation({
    mutationFn: (input: { email: string; password: string }) => post<{ user: User }>("/api/auth/login", input),
    onSuccess: ({ user }) => onAuthed(user),
  });
  const signupMutation = useMutation({
    mutationFn: (input: { name: string; email: string; password: string }) => post<{ user: User }>("/api/auth/signup", input),
    onSuccess: ({ user }) => onAuthed(user),
  });

  const value: AuthContextValue = {
    user: data?.user ?? null,
    isLoading,
    login: async (input) => (await loginMutation.mutateAsync(input)).user,
    signup: async (input) => (await signupMutation.mutateAsync(input)).user,
    logout: async () => {
      await post("/api/auth/logout", {}).catch(() => undefined);
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({ queryKey: ["/api/progress"] });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
