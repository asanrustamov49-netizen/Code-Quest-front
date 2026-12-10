"use client";

import { useEffect, useRef, useState } from "react";
import type { CatMood } from "@/components/ui/CatMascot";

export type CatEvent = "start" | "passed" | "failed" | "hint" | "sleep" | "wake" | "lessonDone";

/** Канон «событие → эмоция» (design/MASCOT.md): одинаково на сайте и во Flutter. */
const MOOD: Record<CatEvent, CatMood> = {
  start: "idle",
  passed: "happy",
  failed: "oops",
  hint: "thinking",
  sleep: "sleep",
  wake: "happy",
  lessonDone: "cheer",
};
const IDLE_MS = 45_000;

/**
 * Состояние кота в уроке: последнее событие, его эмоция и номер (для смены фразы и повтора анимации).
 * Без действий 45 с — кот засыпает; любое нажатие или ввод — просыпается.
 */
export function useCatBuddy() {
  const [state, setState] = useState<{ event: CatEvent; n: number }>({ event: "start", n: 0 });
  const eventRef = useRef<CatEvent>("start");

  const react = (event: CatEvent) => {
    eventRef.current = event;
    setState((prev) => ({ event, n: prev.n + 1 }));
  };

  useEffect(() => {
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        eventRef.current = "sleep";
        setState((prev) => ({ event: "sleep", n: prev.n + 1 }));
      }, IDLE_MS);
    };
    const onActivity = () => {
      if (eventRef.current === "sleep") {
        eventRef.current = "wake";
        setState((prev) => ({ event: "wake", n: prev.n + 1 }));
      }
      arm();
    };
    arm();
    const events = ["keydown", "pointerdown", "input"] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, onActivity));
    };
  }, []);

  return { event: state.event, n: state.n, mood: MOOD[state.event], react };
}
