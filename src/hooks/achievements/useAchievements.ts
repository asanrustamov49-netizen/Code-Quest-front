"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { getCourses } from "@/lib/api/courses";
import { getAchievements, getStats } from "@/lib/api/gamification";
import type { CourseSummary } from "@/types/course";
import { pickCourse } from "@/lib/api/courseChoice";
import type { Achievement, GameStats } from "@/types/gamification";

export type AchievementsData = {
  stats: GameStats;
  achievements: Achievement[];
  /** Первый опубликованный курс (в MVP он один): пройденные уроки и ссылка «Карта курса». */
  course: CourseSummary | null;
};

export type AchievementsState =
  | { status: "loading" }
  | { status: "ready"; data: AchievementsData }
  | { status: "error"; error: ApiError };

async function loadAchievements(signal: AbortSignal): Promise<AchievementsData> {
  const [stats, achievements, courses] = await Promise.all([getStats(signal), getAchievements(signal), getCourses(signal)]);
  return { stats, achievements, course: pickCourse(courses) ?? null };
}

/** Страница достижений: GET /stats, /achievements и /courses. `enabled` — когда токен есть. */
export function useAchievements(enabled: boolean) {
  const [state, setState] = useState<AchievementsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadAchievements(controller.signal)
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : unknownError(),
        });
      });
    return () => controller.abort();
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry } as AchievementsState & { retry: () => void };
}
