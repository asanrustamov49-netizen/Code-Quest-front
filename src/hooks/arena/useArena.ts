"use client";

import { useCallback, useEffect, useState } from "react";
import { getArena } from "@/lib/api/arena";
import { ApiError, unknownError } from "@/lib/api/client";
import { getCourses } from "@/lib/api/courses";
import { pickCourse } from "@/lib/api/courseChoice";
import type { ArenaTask } from "@/types/arena";

export type ArenaData = { tasks: ArenaTask[]; courseId: number | null };

export type ArenaState = { status: "loading" } | { status: "ready"; data: ArenaData } | { status: "error"; error: ApiError };

async function loadArena(signal: AbortSignal): Promise<ArenaData> {
  const [tasks, courses] = await Promise.all([getArena(signal), getCourses(signal)]);
  return { tasks, courseId: pickCourse(courses)?.id ?? null };
}

/**
 * Задачи Arena: GET /arena и /courses (ссылка «Карта курса» в меню).
 * `refresh` перечитывает без экрана загрузки — после попытки обновить счётчик и доступ к разбору.
 */
export function useArena(enabled: boolean) {
  const [state, setState] = useState<ArenaState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadArena(controller.signal)
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState((prev) =>
          prev.status === "ready"
            ? prev
            : { status: "error", error: error instanceof ApiError ? error : unknownError() },
        );
      });
    return () => controller.abort();
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry, refresh } as ArenaState & { retry: () => void; refresh: () => void };
}
