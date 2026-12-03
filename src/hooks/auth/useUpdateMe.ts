"use client";

import { updateMe } from "@/lib/api/auth";
import { useAuthAction } from "./useAuthAction";

/** Изменение профиля: PATCH /auth/me, в ответе — обновлённые user, profile и stats. */
export function useUpdateMe() {
  const { run, status, error, reset } = useAuthAction(updateMe);
  return { updateMe: run, status, error, reset };
}
