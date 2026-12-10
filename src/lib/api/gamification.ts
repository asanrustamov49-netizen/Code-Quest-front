import type { Achievement, Activity, GameStats } from "@/types/gamification";
import { apiRequest } from "./client";

export function getStats(signal?: AbortSignal): Promise<GameStats> {
  return apiRequest<GameStats>("/stats", { signal });
}

export function getAchievements(signal?: AbortSignal): Promise<Achievement[]> {
  return apiRequest<Achievement[]>("/achievements", { signal });
}

/** XP по дням — календарь активности: последние 365 дней или календарный `year`. */
export function getActivity(year: number | null, signal?: AbortSignal): Promise<Activity> {
  return apiRequest<Activity>(year === null ? "/stats/activity" : `/stats/activity?year=${year}`, { signal });
}
