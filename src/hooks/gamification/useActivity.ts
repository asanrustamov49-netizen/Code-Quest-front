"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { getActivity } from "@/lib/api/gamification";
import type { Activity } from "@/types/gamification";

export type ActivityState =
  | { status: "loading" }
  | { status: "ready"; data: Activity }
  | { status: "error"; error: ApiError };

export type ActivityControl = ActivityState & {
  retry: () => void;
  /** Выбранный период: `null` — последние 365 дней, число — календарный год. */
  year: number | null;
  selectYear: (year: number | null) => void;
  /** Идёт загрузка другого года: прежняя сетка остаётся на месте, пока не придёт новая. */
  switching: boolean;
};

/** Календарь активности: XP по дням за год. Грузится отдельно от главной — его ошибка не ломает страницу. */
export function useActivity(enabled: boolean): ActivityControl {
  const [state, setState] = useState<ActivityState>({ status: "loading" });
  const [year, setYear] = useState<number | null>(null);
  const [switching, setSwitching] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    getActivity(year, controller.signal)
      .then((data) => {
        setState({ status: "ready", data });
        setSwitching(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", error: error instanceof ApiError ? error : unknownError() });
        setSwitching(false);
      });
    return () => controller.abort();
  }, [enabled, year, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const selectYear = useCallback(
    (next: number | null) => {
      if (next === year) return;
      setSwitching(true);
      setYear(next);
    },
    [year],
  );

  return { ...state, retry, year, selectYear, switching } as ActivityControl;
}
