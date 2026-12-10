"use client";

import { useSyncExternalStore } from "react";
import type { NavGroup } from "@/components/layout/navigation";

/** Свёрнутые группы сайдбара: хранятся в localStorage, общие для всех вкладок. На сервере все группы раскрыты. */
const KEY = "codequest.navGroups";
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

export function useNavGroups() {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const closed = new Set(raw.split(",").filter(Boolean));
  const toggle = (group: NavGroup) => {
    if (closed.has(group)) closed.delete(group);
    else closed.add(group);
    try {
      localStorage.setItem(KEY, [...closed].join(","));
    } catch {
      // приватный режим
    }
    listeners.forEach((l) => l());
  };
  return { isOpen: (group: NavGroup) => !closed.has(group), toggle };
}
