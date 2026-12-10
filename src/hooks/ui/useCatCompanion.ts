"use client";

import { useSyncExternalStore } from "react";
import type { CatMood } from "@/components/ui/CatMascot";

/**
 * Кот-компаньон: живёт в углу каждой страницы кабинета и реагирует на события учёбы.
 * События шлют хуки действий (`emitCat`) — проверка задания, сдача проекта, урок, уровень.
 */
export type CompanionEvent = "hello" | "checking" | "passed" | "failed" | "error" | "lessonDone" | "projectDone" | "levelUp" | "achievement" | "sleep" | "wake" | "pet";

export const COMPANION_MOOD: Record<CompanionEvent, CatMood> = {
  hello: "idle",
  checking: "thinking",
  passed: "happy",
  failed: "oops",
  error: "oops",
  lessonDone: "cheer",
  projectDone: "cheer",
  levelUp: "cheer",
  achievement: "cheer",
  sleep: "sleep",
  wake: "happy",
  pet: "happy",
};

type State = { event: CompanionEvent; n: number };
let state: State = { event: "hello", n: 0 };
const listeners = new Set<() => void>();

export function emitCat(event: CompanionEvent) {
  state = { event, n: state.n + 1 };
  listeners.forEach((l) => l());
}

/** Событие по итогам награды: уровень и достижения важнее простого «верно». */
export function emitReward(reward: { levelUp?: boolean; newAchievements?: unknown[] } | null | undefined, fallback: CompanionEvent) {
  emitCat(reward?.levelUp ? "levelUp" : reward?.newAchievements?.length ? "achievement" : fallback);
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}
const SERVER: State = { event: "hello", n: 0 };

export function useCatCompanion() {
  const s = useSyncExternalStore(subscribe, () => state, () => SERVER);
  return { ...s, mood: COMPANION_MOOD[s.event] };
}
