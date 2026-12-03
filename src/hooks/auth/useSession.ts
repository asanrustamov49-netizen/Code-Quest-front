"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getMe } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { UNAUTHORIZED_EVENT } from "@/lib/api/token";
import type { Me } from "@/types/auth";
import { useHasToken } from "./useHasToken";
import { loginUrl } from "@/utils/authRedirect";

export type SessionState =
  | { status: "loading" }
  | { status: "ready"; me: Me }
  | { status: "error"; error: ApiError };

/**
 * Сессия для защищённой страницы: нет токена → `/auth?next=<текущий адрес>`;
 * токен есть → GET /auth/me. Просроченный токен (401) client.ts удаляет сам — здесь
 * это тоже приводит к переходу на вход. Сетевую ошибку можно повторить (`retry`).
 */
export function useSession() {
  const router = useRouter();
  const pathname = usePathname();
  const hasToken = useHasToken();
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  const hadToken = useRef(false);
  const expired = useRef(false);

  useEffect(() => {
    if (hasToken) {
      hadToken.current = true;
      return;
    }
    if (hasToken === false) {
      // Токен был и пропал без 401 — это выход (здесь или в другой вкладке): на чистый /auth.
      router.replace(hadToken.current && !expired.current ? "/auth" : loginUrl(`${pathname}${window.location.search}`));
    }
  }, [hasToken, pathname, router]);

  useEffect(() => {
    const onUnauthorized = () => {
      expired.current = true;
      router.replace(loginUrl(`${pathname}${window.location.search}`));
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [pathname, router]);

  useEffect(() => {
    if (!hasToken) return;
    const controller = new AbortController();
    getMe(controller.signal)
      .then((me) => setState({ status: "ready", me }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : new ApiError(0, "UNKNOWN_ERROR", "Не удалось загрузить профиль."),
        });
      });
    return () => controller.abort();
  }, [hasToken, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry } as SessionState & { retry: () => void };
}
