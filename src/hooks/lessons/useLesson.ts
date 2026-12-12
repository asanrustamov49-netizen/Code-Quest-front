"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { setChosenCourseId } from "@/lib/api/courseChoice";
import { getCourse, getProgress } from "@/lib/api/courses";
import { getStats } from "@/lib/api/gamification";
import { getLesson } from "@/lib/api/lessons";
import type { CourseDetail, Progress } from "@/types/course";
import type { GameStats } from "@/types/gamification";
import type { Lesson } from "@/types/lesson";

export type LessonData = { lesson: Lesson; course: CourseDetail; progress: Progress; stats: GameStats };

export type LessonState =
  | { status: "loading" }
  | { status: "ready"; data: LessonData }
  | { status: "error"; error: ApiError };

async function loadLesson(lessonId: number, signal?: AbortSignal): Promise<LessonData> {
  const lesson = await getLesson(lessonId, signal);
  const [course, progress, stats] = await Promise.all([
    getCourse(lesson.courseId, signal),
    getProgress(lesson.courseId, signal),
    getStats(signal),
  ]);
  return { lesson, course, progress, stats };
}

/**
 * Урок: GET /lessons/:id, затем курс (модуль, соседние уроки), прогресс (следующий урок) и /stats
 * (XP в шапке). `refresh` — тихое обновление после награды: прежние данные остаются, если запрос не удался.
 */
export function useLesson(lessonId: number, enabled: boolean) {
  const [state, setState] = useState<LessonState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const latestRefresh = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadLesson(lessonId, controller.signal)
      .then((data) => {
        // открытый урок делает его курс текущим: меню и главная ведут туда же
        setChosenCourseId(data.lesson.courseId);
        setState({ status: "ready", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          error: error instanceof ApiError ? error : unknownError(),
        });
      });
    return () => controller.abort();
  }, [lessonId, enabled, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  const markSolved = useCallback((exerciseId: number) => {
    setState((s) =>
      s.status !== "ready"
        ? s
        : {
            ...s,
            data: {
              ...s.data,
              lesson: { ...s.data.lesson, exercises: s.data.lesson.exercises.map((e) => (e.id === exerciseId ? { ...e, solved: true } : e)) },
            },
          },
    );
  }, []);

  const refresh = useCallback(() => {
    const id = ++latestRefresh.current;
    loadLesson(lessonId)
      .then((data) => {
        if (id !== latestRefresh.current) return;
        setState((s) => {
          if (s.status !== "ready" || s.data.lesson.id !== lessonId) return s;
          // «Решено» не откатывается: ответ мог уйти на сервер раньше, чем засчиталась последняя попытка.
          const solved = new Set(s.data.lesson.exercises.filter((e) => e.solved).map((e) => e.id));
          const exercises = data.lesson.exercises.map((e) => (solved.has(e.id) ? { ...e, solved: true } : e));
          return { status: "ready", data: { ...data, lesson: { ...data.lesson, exercises } } };
        });
      })
      .catch(() => {});
  }, [lessonId]);

  return { ...state, retry, markSolved, refresh } as LessonState & {
    retry: () => void;
    markSolved: (exerciseId: number) => void;
    refresh: () => void;
  };
}
