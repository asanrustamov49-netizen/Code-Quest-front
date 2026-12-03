"use client";

import { useSyncExternalStore } from "react";
import { getToken, TOKEN_CHANGE_EVENT, UNAUTHORIZED_EVENT } from "@/lib/api/token";

function subscribe(onChange: () => void) {
  const events = ["storage", TOKEN_CHANGE_EVENT, UNAUTHORIZED_EVENT];
  for (const name of events) window.addEventListener(name, onChange);
  return () => {
    for (const name of events) window.removeEventListener(name, onChange);
  };
}

/**
 * Есть ли сохранённый токен (без запроса к API). `null` — ещё неизвестно (серверный рендер):
 * интерфейс в этот момент не должен показывать ни «Войти», ни «Выйти».
 */
export function useHasToken(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => getToken() !== null,
    () => null,
  );
}
