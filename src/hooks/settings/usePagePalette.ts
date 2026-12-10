"use client";

import { useSyncExternalStore } from "react";
import { APPEARANCE_OPTIONS, type Appearance } from "./useAppearance";

/**
 * Своя палитра у отдельных разделов (настройки → «Палитра разделов» и окно кота-наставника).
 * Хранится в браузере; применяется атрибутом `data-accent` на области содержимого (AppShell),
 * шапка и меню остаются в палитре сайта. Нет записи — раздел как весь сайт.
 */
export const PAGE_KEYS = ["dashboard", "learning", "projects", "arena", "achievements", "mentor", "profile"] as const;
export type PageKey = (typeof PAGE_KEYS)[number];
export type Accent = Appearance["accent"];

const KEY = "codequest.pagePalette";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): Partial<Record<PageKey, Accent>> {
  try {
    const value = JSON.parse(raw || "{}") as Record<string, string>;
    const result: Partial<Record<PageKey, Accent>> = {};
    for (const page of PAGE_KEYS) {
      const accent = value[page];
      if ((APPEARANCE_OPTIONS.accent as readonly string[]).includes(accent)) result[page] = accent as Accent;
    }
    return result;
  } catch {
    return {};
  }
}

function write(next: Partial<Record<PageKey, Accent>>) {
  try {
    if (Object.keys(next).length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // приватный режим: выбор действует до перезагрузки
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Сбросить палитры всех разделов (кнопка «Сбросить» во внешнем виде). */
export function resetPagePalettes() {
  write({});
}

/** Раздел сайта по адресу (без языка): к нему привязывается своя палитра. */
export function pageKeyFor(path: string): PageKey | null {
  if (path.startsWith("/dashboard")) return "dashboard";
  if (path.startsWith("/courses") || path.startsWith("/lessons")) return "learning";
  if (path.startsWith("/projects")) return "projects";
  if (path.startsWith("/arena")) return "arena";
  if (path.startsWith("/achievements")) return "achievements";
  if (path.startsWith("/mentor")) return "mentor";
  if (path.startsWith("/profile")) return "profile";
  return null;
}

export function usePagePalette() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const palettes = parse(raw);
  /** `null` — раздел снова в палитре сайта. */
  const set = (page: PageKey, accent: Accent | null) => {
    const next = { ...palettes };
    if (accent) next[page] = accent;
    else delete next[page];
    write(next);
  };
  return { palettes, set };
}
