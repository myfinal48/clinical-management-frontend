"use client";

import { useSession } from "next-auth/react";
import type { Session } from "next-auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface UseAuthReturn {
  session: Session | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  user: Session["user"] | null;
  userId: number | null;
  role: string | null;
}

export function useAuth(): UseAuthReturn {
  const { data: session, status } = useSession();

  const isAuthenticated = status === "authenticated";
  const user = session?.user ?? null;

  let userId: number | null = null;
  const rawId = (user as any)?.id;
  if (typeof rawId === "string") {
    const parsed = parseInt(rawId, 10);
    userId = Number.isNaN(parsed) ? null : parsed;
  } else if (typeof rawId === "number") {
    userId = rawId;
  }

  const role = (user as any)?.role ? String((user as any).role) : null;

  return {
    session: session ?? null,
    status: status as AuthStatus,
    isAuthenticated,
    user,
    userId,
    role,
  };
}
