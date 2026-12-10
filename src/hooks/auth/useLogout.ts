"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { logout } from "@/lib/api/auth";

/** Выход: эндпоинта нет — токен удаляется на клиенте, ученик уходит на страницу входа. */
export function useLogout() {
  const router = useRouter();
  const { path } = useI18n();
  return useCallback(() => {
    logout();
    router.replace(path("/auth"));
  }, [path, router]);
}
