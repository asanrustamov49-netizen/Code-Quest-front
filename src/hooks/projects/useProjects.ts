"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { getCourses } from "@/lib/api/courses";
import { getProjects } from "@/lib/api/projects";
import { pickCourse } from "@/lib/api/courseChoice";
import type { Project } from "@/types/project";

export type ProjectsData = { projects: Project[]; courseId: number | null };

export type ProjectsState =
  | { status: "loading" }
  | { status: "ready"; data: ProjectsData }
  | { status: "error"; error: ApiError };

async function loadProjects(signal: AbortSignal): Promise<ProjectsData> {
  const [projects, courses] = await Promise.all([getProjects(signal), getCourses(signal)]);
  return { projects, courseId: pickCourse(courses)?.id ?? null };
}

/** Список мини-проектов: GET /projects и /courses (ссылка «Карта курса» в меню). */
export function useProjects(enabled: boolean) {
  const [state, setState] = useState<ProjectsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadProjects(controller.signal)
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

  return { ...state, retry } as ProjectsState & { retry: () => void };
}
