"use client";

import { useEffect, useSyncExternalStore } from "react";

/** Разделы, которые ученик уже открывал (для «Изучено разделов x/N» в путеводителе). Хранится в localStorage. */
const KEY = "codequest.guide";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** `current` — раздел открытой страницы: отмечается изученным. */
export function useGuideVisits(current: string | null) {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const visited = raw.split(",").filter(Boolean);
  useEffect(() => {
    const list = read().split(",").filter(Boolean);
    if (!current || list.includes(current)) return;
    try {
      localStorage.setItem(KEY, [...list, current].join(","));
    } catch {
      return;
    }
    listeners.forEach((l) => l());
  }, [current]);
  return visited;
}
