import type { ExerciseAnswer, SubmitResult } from "@/types/lesson";
import { apiRequest } from "./client";

export function submitExercise(id: number, answer: ExerciseAnswer): Promise<SubmitResult> {
  return apiRequest<SubmitResult>(`/exercises/${id}/submit`, { method: "POST", body: { answer } });
}
