"use client";

import { useAuthAction } from "@/hooks/auth/useAuthAction";
import { getArenaReview } from "@/lib/api/arena";

/** Разбор задачи Arena по запросу ученика: GET /exercises/:id/review. */
export function useArenaReview() {
  const { run, status, error } = useAuthAction(getArenaReview);
  return { load: run, status, error };
}
