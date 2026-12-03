import type { Achievement, GameStats } from "@/types/gamification";
import { apiRequest } from "./client";

export function getStats(signal?: AbortSignal): Promise<GameStats> {
  return apiRequest<GameStats>("/stats", { signal });
}

export function getAchievements(signal?: AbortSignal): Promise<Achievement[]> {
  return apiRequest<Achievement[]>("/achievements", { signal });
}
