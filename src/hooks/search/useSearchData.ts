"use client";

import { useEffect, useState } from "react";
import { getArena } from "@/lib/api/arena";
import { getCourse, getCourses } from "@/lib/api/courses";
import { getAchievements } from "@/lib/api/gamification";
import { getProjects } from "@/lib/api/projects";
import type { ArenaTask } from "@/types/arena";
import type { CourseDetail } from "@/types/course";
import type { Achievement } from "@/types/gamification";
import { pickCourse } from "@/lib/api/courseChoice";
import type { Project } from "@/types/project";

export type SearchData = { course: CourseDetail | null; projects: Project[]; arena: ArenaTask[]; achievements: Achievement[] };
export type SearchDataState = { status: "idle" | "loading" | "error" } | { status: "ready"; data: SearchData };

/** Общий кэш поиска и уведомлений: живёт минуту, потом данные запрашиваются заново. Ошибка сбрасывает кэш. */
const TTL = 60_000;
let cache: Promise<SearchData> | null = null;
let cachedAt = 0;

async function load(): Promise<SearchData> {
  const [courses, projects, arena, achievements] = await Promise.all([
    getCourses(),
    getProjects().catch(() => []),
    getArena().catch(() => []),
    getAchievements().catch(() => []),
  ]);
  const course = pickCourse(courses) ? await getCourse(pickCourse(courses)!.id) : null;
  return { course, projects, arena, achievements };
}

/** Данные для быстрого поиска и уведомлений: курс (модули, уроки), проекты, задачи Arena, достижения. */
export function useSearchData(enabled: boolean): SearchDataState {
  const [state, setState] = useState<SearchDataState>({ status: "idle" });
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    if (!cache || Date.now() - cachedAt > TTL) {
      cache = load();
      cachedAt = Date.now();
    }
    const pending = cache;
    const timer = window.setTimeout(() => alive && setState((s) => (s.status === "ready" ? s : { status: "loading" })), 0);
    pending.then(
      (data) => alive && setState({ status: "ready", data }),
      () => {
        cache = null;
        if (alive) setState({ status: "error" });
      },
    );
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [enabled]);
  return state;
}
