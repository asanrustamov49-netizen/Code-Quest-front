"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copying" | "done" | "failed";

/** Сколько держится «Скопировано» / «Не удалось», прежде чем кнопка вернётся к обычному виду. */
const RESET_MS = 1800;

/** Запасной путь, когда Clipboard API недоступен (нет прав, не HTTPS, встроенный браузер). */
function legacyCopy(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  const focused = document.activeElement as HTMLElement | null;
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  focused?.focus();
  return ok;
}

/** Копирование текста в буфер обмена: состояние для кнопки (копируем → готово / ошибка → снова обычная). */
export function useCopy() {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    window.clearTimeout(timer.current);
    setState("copying");
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }
    setState(ok ? "done" : "failed");
    timer.current = window.setTimeout(() => setState("idle"), RESET_MS);
    return ok;
  }, []);

  return { state, copy };
}
