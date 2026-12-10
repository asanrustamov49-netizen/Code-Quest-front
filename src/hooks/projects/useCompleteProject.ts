"use client";

import { useAuthAction } from "@/hooks/auth/useAuthAction";
import { emitCat, emitReward } from "@/hooks/ui/useCatCompanion";
import { completeProject } from "@/lib/api/projects";

async function complete({ id, code }: { id: number; code: string }) {
  emitCat("checking");
  try {
    const result = await completeProject(id, code);
    if (result.passed) emitReward(result, result.projectCompleted ? "projectDone" : "passed");
    else emitCat("failed");
    return result;
  } catch (caught) {
    emitCat("error");
    throw caught;
  }
}

/** Сдача проекта: POST /projects/:id/complete. Непройденные тесты — это `200` с `passed: false`, не ошибка. */
export function useCompleteProject() {
  const { run, status, error } = useAuthAction(complete);
  return { submit: run, status, error };
}
