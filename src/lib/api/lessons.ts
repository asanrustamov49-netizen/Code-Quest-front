import type { Lesson, LessonCompleteResult } from "@/types/lesson";
import { apiRequest } from "./client";

export function getLesson(id: number, signal?: AbortSignal): Promise<Lesson> {
  return apiRequest<Lesson>(`/lessons/${id}`, { signal });
}

/** Только для урока без заданий; урок с заданиями завершается их решением (409 LESSON_HAS_EXERCISES). */
export function completeLesson(lessonId: number): Promise<LessonCompleteResult> {
  return apiRequest<LessonCompleteResult>("/progress/lesson-complete", { method: "POST", body: { lessonId } });
}
