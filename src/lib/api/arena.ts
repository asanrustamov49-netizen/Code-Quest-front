import type { ArenaReview, ArenaTask } from "@/types/arena";
import { apiRequest } from "./client";

export function getArena(signal?: AbortSignal): Promise<ArenaTask[]> {
  return apiRequest<ArenaTask[]>("/arena", { signal });
}

export function getArenaReview(id: number): Promise<ArenaReview> {
  return apiRequest<ArenaReview>(`/exercises/${id}/review`);
}
