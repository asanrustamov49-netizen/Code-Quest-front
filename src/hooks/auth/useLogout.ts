"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { logout } from "@/lib/api/auth";

/** Выход: эндпоинта нет — токен удаляется на клиенте, ученик уходит на страницу входа. */
export function useLogout() {
  const router = useRouter();
  return useCallback(() => {
    logout();
    router.replace("/auth");
  }, [router]);
}
