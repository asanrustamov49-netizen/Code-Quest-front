"use client";

import { useSyncExternalStore } from "react";

/** Вид страницы кота-наставника: фон чата и размер текста. Палитра страницы — в usePagePalette("mentor"). */
export const MENTOR_LOOK_OPTIONS = {
  backdrop: ["wash", "plain", "grid", "dots"],
  text: ["sm", "md", "lg"],
} as const;

type Options = typeof MENTOR_LOOK_OPTIONS;
export type MentorLook = { [K in keyof Options]: Options[K][number] };

const DEFAULT: MentorLook = { backdrop: "wash", text: "md" };
const KEY = "codequest.mentorLook";
const listeners = new Set<() => void>();

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): MentorLook {
  try {
    const value = JSON.parse(raw || "{}") as Record<string, string>;
    const look = { ...DEFAULT };
    for (const key of Object.keys(MENTOR_LOOK_OPTIONS) as (keyof Options)[]) {
      if ((MENTOR_LOOK_OPTIONS[key] as readonly string[]).includes(value[key])) (look as Record<string, string>)[key] = value[key];
    }
    return look;
  } catch {
    return DEFAULT;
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

export function useMentorLook() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const look = parse(raw);
  const set = <K extends keyof MentorLook>(key: K, value: MentorLook[K]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...look, [key]: value }));
    } catch {
      // приватный режим
    }
    listeners.forEach((l) => l());
  };
  const reset = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // приватный режим
    }
    listeners.forEach((l) => l());
  };
  return { look, set, reset, isDefault: look.backdrop === DEFAULT.backdrop && look.text === DEFAULT.text };
}
