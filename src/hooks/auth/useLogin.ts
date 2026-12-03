"use client";

import { login } from "@/lib/api/auth";
import { useAuthAction } from "./useAuthAction";

/** Вход: POST /auth/login, токен сохраняет lib/api/auth. */
export function useLogin() {
  const { run, status, error, reset } = useAuthAction(login);
  return { login: run, status, error, reset };
}
