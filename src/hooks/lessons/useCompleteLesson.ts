"use client";

import { useAuthAction } from "@/hooks/auth/useAuthAction";
import { emitCat, emitReward } from "@/hooks/ui/useCatCompanion";
import { completeLesson } from "@/lib/api/lessons";

async function complete(lessonId: number) {
  try {
    const result = await completeLesson(lessonId);
    emitReward(result, "lessonDone");
    return result;
  } catch (caught) {
    emitCat("error");
    throw caught;
  }
}

/** Завершение урока без заданий: POST /progress/lesson-complete. */
export function useCompleteLesson() {
  const { run, status, error } = useAuthAction(complete);
  return { complete: run, status, error };
}
