"use client";

import { useCallback, useRef, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";

export type ActionStatus = "idle" | "loading" | "success" | "error";

/**
 * Общая часть useLogin / useRegister: состояние запроса и ошибка API.
 * Неожиданная ошибка (не ApiError) тоже показывается понятным текстом, а не падением.
 * Пока запрос идёт, повторный `run` возвращает null: состояние React отстаёт от автоповтора клавиш.
 */
export function useAuthAction<TBody, TResult>(request: (body: TBody) => Promise<TResult>) {
  const [status, setStatus] = useState<ActionStatus>("idle");
  const [error, setError] = useState<ApiError | null>(null);
  const inFlight = useRef(false);

  const run = useCallback(
    async (body: TBody): Promise<TResult | null> => {
      if (inFlight.current) return null;
      inFlight.current = true;
      setStatus("loading");
      setError(null);
      try {
        const result = await request(body);
        setStatus("success");
        return result;
      } catch (caught) {
        setError(
          caught instanceof ApiError ? caught : unknownError(),
        );
        setStatus("error");
        return null;
      } finally {
        inFlight.current = false;
      }
    },
    [request],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
  }, []);

  return { run, status, error, reset };
}
