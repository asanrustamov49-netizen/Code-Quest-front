"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getCourse, getCourses, getProgress } from "@/lib/api/courses";
import { getAchievements, getStats } from "@/lib/api/gamification";
import { getProjects } from "@/lib/api/projects";
import type { CourseDetail, Progress } from "@/types/course";
import type { Achievement, GameStats } from "@/types/gamification";
import type { Project } from "@/types/project";

export type DashboardData = {
  stats: GameStats;
  achievements: Achievement[];
  projects: Project[];
  /** Первый опубликованный курс (в MVP он один) или null, если курсов нет. */
  course: CourseDetail | null;
  progress: Progress | null;
};

export type DashboardState =
  | { status: "loading" }
  | { status: "ready"; data: DashboardData }
  | { status: "error"; error: ApiError };

async function loadDashboard(signal: AbortSignal): Promise<DashboardData> {
  const [stats, achievements, projects, courses] = await Promise.all([
    getStats(signal),
    getAchievements(signal),
    getProjects(signal),
    getCourses(signal),
  ]);
  const first = courses[0];
  if (!first) return { stats, achievements, projects, course: null, progress: null };
  const [course, progress] = await Promise.all([getCourse(first.id, signal), getProgress(first.id, signal)]);
  return { stats, achievements, projects, course, progress };
}

/** Данные главной: статистика, курс с прогрессом, достижения, проекты. `enabled` — когда токен есть. */
export function useDashboard(enabled: boolean) {
  const [state, setState] = useState<DashboardState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadDashboard(controller.signal)
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : new ApiError(0, "UNKNOWN_ERROR", "Не удалось загрузить данные главной."),
        });
      });
    return () => controller.abort();
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry } as DashboardState & { retry: () => void };
}
