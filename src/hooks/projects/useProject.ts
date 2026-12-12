"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { getCourses } from "@/lib/api/courses";
import { getStats } from "@/lib/api/gamification";
import { getProject, updateChecklist } from "@/lib/api/projects";
import type { GameStats } from "@/types/gamification";
import { pickCourse } from "@/lib/api/courseChoice";
import type { ProjectDetail } from "@/types/project";

export type ProjectData = { project: ProjectDetail; stats: GameStats; courseId: number | null };

export type ProjectState =
  | { status: "loading" }
  | { status: "ready"; data: ProjectData }
  | { status: "error"; error: ApiError };

const toApiError = (error: unknown) => (error instanceof ApiError ? error : unknownError());

async function loadProject(projectId: number, signal?: AbortSignal): Promise<ProjectData> {
  const [project, stats, courses] = await Promise.all([getProject(projectId, signal), getStats(signal), getCourses(signal)]);
  return { project, stats, courseId: pickCourse(courses)?.id ?? null };
}

/**
 * Страница мини-проекта: GET /projects/:id, /stats (XP в шапке) и /courses (меню).
 * `toggleItem` отмечает пункт чек-листа сразу, отправляет весь массив отметок и при ошибке
 * возвращает последнее состояние, подтверждённое сервером. Учитывается ответ только на последнюю отметку.
 * `refresh` — тихое обновление после сдачи: прежние данные остаются, если запрос не удался.
 */
export function useProject(projectId: number, enabled: boolean) {
  const [state, setState] = useState<ProjectState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [checklistError, setChecklistError] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);
  const confirmed = useRef<ProjectDetail | null>(null);
  const latestToggle = useRef(0);

  const setProject = useCallback((project: ProjectDetail) => {
    setState((s) => (s.status === "ready" ? { status: "ready", data: { ...s.data, project } } : s));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadProject(projectId, controller.signal)
      .then((data) => {
        confirmed.current = data.project;
        setState({ status: "ready", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", error: toApiError(error) });
      });
    return () => controller.abort();
  }, [projectId, enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
    loadProject(projectId)
      .then((data) => {
        confirmed.current = data.project;
        setState((s) => (s.status === "ready" ? { status: "ready", data } : s));
      })
      .catch(() => {});
  }, [projectId]);

  const toggleItem = useCallback(
    (index: number) => {
      if (state.status !== "ready") return;
      const current = state.data.project;
      const done = current.checklist.map((item, i) => (i === index ? !item.done : item.done));
      setProject({ ...current, checklist: current.checklist.map((item, i) => ({ ...item, done: done[i]! })) });
      setChecklistError(null);
      setSaving(true);
      const id = ++latestToggle.current;
      updateChecklist(projectId, done)
        .then((project) => {
          confirmed.current = project;
          if (id !== latestToggle.current) return;
          setProject(project);
          setSaving(false);
        })
        .catch((error: unknown) => {
          if (id !== latestToggle.current) return;
          if (confirmed.current) setProject(confirmed.current);
          setChecklistError(toApiError(error));
          setSaving(false);
        });
    },
    [state, projectId, setProject],
  );

  return { ...state, retry, refresh, toggleItem, saving, checklistError } as ProjectState & {
    retry: () => void;
    refresh: () => void;
    toggleItem: (index: number) => void;
    saving: boolean;
    checklistError: ApiError | null;
  };
}
