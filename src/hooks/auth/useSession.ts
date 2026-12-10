"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getMe } from "@/lib/api/auth";
import { ApiError, unknownError } from "@/lib/api/client";
import { UNAUTHORIZED_EVENT } from "@/lib/api/token";
import type { Me } from "@/types/auth";
import { useHasToken } from "./useHasToken";
import { loginUrl } from "@/utils/authRedirect";
import { useI18n } from "@/hooks/i18n/useI18n";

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
  const { path } = useI18n();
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
      router.replace(path(hadToken.current && !expired.current ? "/auth" : loginUrl(`${pathname}${window.location.search}`)));
    }
  }, [hasToken, path, pathname, router]);

  useEffect(() => {
    const onUnauthorized = () => {
      expired.current = true;
      router.replace(path(loginUrl(`${pathname}${window.location.search}`)));
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [path, pathname, router]);

  useEffect(() => {
    if (!hasToken) return;
    const controller = new AbortController();
    getMe(controller.signal)
      .then((me) => setState({ status: "ready", me }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : unknownError(),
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
