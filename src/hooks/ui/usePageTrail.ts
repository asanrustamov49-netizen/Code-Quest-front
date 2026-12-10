"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Путь в шапке по истории: последние страницы, которые ученик открывал в этой вкладке
 * (sessionStorage). «Кот-наставник › Настройки» — если в настройки пришли от кота.
 */
export type TrailItem = { href: string; title: string };

const KEY = "codequest.trail";
const MAX = 4;
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string {
  if (cache !== null) return cache;
  try {
    cache = sessionStorage.getItem(KEY) ?? "[]";
  } catch {
    cache = "[]";
  }
  return cache;
}

function parse(raw: string): TrailItem[] {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((i) => typeof i?.href === "string" && typeof i?.title === "string") : [];
  } catch {
    return [];
  }
}

function record(item: TrailItem) {
  // одна запись на раздел: повторный заход переносит его в конец (чаты кота — один «Кот-наставник»)
  const list = parse(read()).filter((i) => i.title !== item.title && i.href !== item.href);
  list.push(item);
  const next = JSON.stringify(list.slice(-MAX));
  if (next === cache) return;
  cache = next;
  try {
    sessionStorage.setItem(KEY, next);
  } catch {
    // приватный режим: путь живёт до перезагрузки
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Записывает текущую страницу и возвращает до `depth` предыдущих (старые первыми). */
export function usePageTrail(href: string, title: string, depth = 2): TrailItem[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  useEffect(() => {
    if (title) record({ href, title });
  }, [href, title]);
  return parse(raw)
    .filter((i) => i.href !== href && i.title !== title)
    .slice(-depth);
}
