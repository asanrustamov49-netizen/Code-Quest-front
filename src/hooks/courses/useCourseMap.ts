"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { setChosenCourseId } from "@/lib/api/courseChoice";
import { getCourse, getProgress } from "@/lib/api/courses";
import { getProjects } from "@/lib/api/projects";
import type { CourseDetail, Progress } from "@/types/course";
import type { Project } from "@/types/project";

export type CourseMapData = { course: CourseDetail; progress: Progress; projects: Project[] };

export type CourseMapState =
  | { status: "loading" }
  | { status: "ready"; data: CourseMapData }
  | { status: "error"; error: ApiError };

/** Карта курса: GET /courses/:id, GET /progress?courseId, GET /projects. `enabled` — когда токен есть. */
export function useCourseMap(courseId: number, enabled: boolean) {
  const [state, setState] = useState<CourseMapState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    Promise.all([getCourse(courseId, controller.signal), getProgress(courseId, controller.signal), getProjects(controller.signal)])
      .then(([course, progress, projects]) => {
        setChosenCourseId(course.id);
        setState({ status: "ready", data: { course, progress, projects } });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : unknownError(),
        });
      });
    return () => controller.abort();
  }, [courseId, enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry } as CourseMapState & { retry: () => void };
}
