"use client";

import { useAuthAction } from "@/hooks/auth/useAuthAction";
import { submitExercise } from "@/lib/api/exercises";
import { emitCat, emitReward } from "@/hooks/ui/useCatCompanion";
import type { ExerciseAnswer } from "@/types/lesson";

/** Кот-компаньон думает, пока идёт проверка, и реагирует на итог. */
async function submit({ id, answer }: { id: number; answer: ExerciseAnswer }) {
  emitCat("checking");
  try {
    const result = await submitExercise(id, answer);
    if (result.passed) emitReward(result, result.lessonCompleted ? "lessonDone" : "passed");
    else emitCat("failed");
    return result;
  } catch (caught) {
    emitCat("error");
    throw caught;
  }
}

/** Отправка ответа: POST /exercises/:id/submit. Неверный ответ — это `200` с `passed: false`, не ошибка. */
export function useSubmitExercise() {
  const { run, status, error, reset } = useAuthAction(submit);
  return { submit: run, status, error, reset };
}
