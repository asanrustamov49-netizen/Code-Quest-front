"use client";

import { useCallback, useEffect, useState } from "react";
import { getAdminCourses, getAdminOverview, getAdminUsers } from "@/lib/api/admin";
import { ApiError, unknownError } from "@/lib/api/client";
import type { AdminCourse, AdminOverview, AdminUser } from "@/types/admin";

export type AdminData = { overview: AdminOverview; users: AdminUser[]; courses: AdminCourse[] };

export type AdminState =
  | { status: "loading" }
  | { status: "ready"; data: AdminData }
  | { status: "error"; error: ApiError };

async function loadAdmin(signal: AbortSignal): Promise<AdminData> {
  const [overview, users, courses] = await Promise.all([getAdminOverview(signal), getAdminUsers(100, signal), getAdminCourses(signal)]);
  return { overview, users, courses };
}

/**
 * Админка: сводка, пользователи и курсы. `enabled` — только когда сессия уже знает, что это
 * администратор (роль всё равно проверяет сервер). `replaceCourse` — после смены статуса
 * курс обновляется на месте, сводка пересчитывается.
 */
export function useAdmin(enabled: boolean) {
  const [state, setState] = useState<AdminState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadAdmin(controller.signal)
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", error: error instanceof ApiError ? error : unknownError() });
      });
    return () => controller.abort();
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const replaceCourse = useCallback((course: AdminCourse) => {
    setState((prev) => {
      if (prev.status !== "ready") return prev;
      const courses = prev.data.courses.map((item) => (item.id === course.id ? course : item));
      const published = courses.filter((item) => item.status === "published").length;
      const overview = { ...prev.data.overview, courses: { total: courses.length, published, drafts: courses.length - published } };
      return { status: "ready", data: { ...prev.data, courses, overview } };
    });
  }, []);

  return { ...state, retry, replaceCourse } as AdminState & { retry: () => void; replaceCourse: (course: AdminCourse) => void };
}
