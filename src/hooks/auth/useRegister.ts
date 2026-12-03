"use client";

import { register } from "@/lib/api/auth";
import { useAuthAction } from "./useAuthAction";

/** Регистрация: POST /auth/register, токен сохраняет lib/api/auth. */
export function useRegister() {
  const { run, status, error, reset } = useAuthAction(register);
  return { register: run, status, error, reset };
}
