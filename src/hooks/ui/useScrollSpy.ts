"use client";

import { useEffect, useState } from "react";

/** Отступ сверху: под шапкой. Раздел «текущий», когда его верх поднялся выше этой линии. */
const TOP = 120;

/**
 * Какой раздел страницы сейчас в верхней части экрана — для подсветки пункта в меню разделов.
 * Внизу страницы короткие последние разделы не могут доехать до верха, поэтому там выбирается
 * последний видимый; нажатие на пункт меню (смена `#hash`) подсвечивает его сразу.
 */
export function useScrollSpy(ids: readonly string[], enabled = true): string {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");

  useEffect(() => {
    if (!enabled) return;
    const list = key.split("|");
    let frame = 0;
    let pinned: string | null = null; // пункт, выбранный кликом, — до следующей ручной прокрутки

    const compute = () => {
      frame = 0;
      const targets = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
      if (!targets.length) return;
      if (pinned) {
        setActive(pinned);
        return;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = targets[0]!.id;
      for (const t of targets) {
        const top = t.getBoundingClientRect().top;
        if (atBottom ? top < window.innerHeight - 80 : top <= TOP) current = t.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    const onHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!list.includes(id)) return;
      pinned = id;
      setActive(id);
    };
    // колесо, тач и клавиши — это прокрутка пользователем: клик-выбор больше не держим
    const release = () => {
      pinned = null;
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, [key, enabled]);

  return active;
}
