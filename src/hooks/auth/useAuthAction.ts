"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/lib/api/client";

export type ActionStatus = "idle" | "loading" | "success" | "error";

/**
 * Общая часть useLogin / useRegister: состояние запроса и ошибка API.
 * Неожиданная ошибка (не ApiError) тоже показывается понятным текстом, а не падением.
 */
export function useAuthAction<TBody, TResult>(request: (body: TBody) => Promise<TResult>) {
  const [status, setStatus] = useState<ActionStatus>("idle");
  const [error, setError] = useState<ApiError | null>(null);

  const run = useCallback(
    async (body: TBody): Promise<TResult | null> => {
      setStatus("loading");
      setError(null);
      try {
        const result = await request(body);
        setStatus("success");
        return result;
      } catch (caught) {
        setError(
          caught instanceof ApiError ? caught : new ApiError(0, "UNKNOWN_ERROR", "Что-то пошло не так. Попробуйте ещё раз."),
        );
        setStatus("error");
        return null;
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
