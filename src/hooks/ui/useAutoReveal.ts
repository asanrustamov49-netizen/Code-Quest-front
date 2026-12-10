"use client";

import { useEffect, type RefObject } from "react";

/**
 * Карточки страницы (всё с `data-card`) мягко проявляются, когда попадают в экран, — как секции
 * на лендинге. Карточки, появившиеся позже (после загрузки данных), подхватываются сами.
 * При «уменьшить движение» и «Анимации: минимум» ничего не скрывается.
 */
export function useAutoReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") return;

    let batch = 0;
    let batchTimer = 0;
    const done = (target: HTMLElement) => {
      target.classList.remove("reveal-armed", "reveal-in");
      target.style.removeProperty("--reveal-delay");
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          // карточки, вошедшие в экран одновременно, идут лесенкой
          target.style.setProperty("--reveal-delay", `${Math.min(batch, 6) * 60}ms`);
          batch += 1;
          window.clearTimeout(batchTimer);
          batchTimer = window.setTimeout(() => (batch = 0), 120);
          target.classList.add("reveal-in");
          target.addEventListener("transitionend", () => done(target), { once: true });
          window.setTimeout(() => done(target), 1400);
          io.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
    const arm = () => {
      for (const card of el.querySelectorAll<HTMLElement>("[data-card]:not([data-revealed])")) {
        card.dataset.revealed = "";
        if (card.parentElement?.closest("[data-card]")) continue;
        card.classList.add("reveal-armed");
        io.observe(card);
      }
    };
    arm();
    const mo = new MutationObserver(arm);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
      window.clearTimeout(batchTimer);
      // карточки, которые ещё ждали появления, больше никто не покажет (перезапуск эффекта при
      // пересборке и в dev-режиме React) — снимаем с них «взвод», следующий запуск возьмёт их заново
      for (const card of el.querySelectorAll<HTMLElement>("[data-card][data-revealed]")) {
        if (card.classList.contains("reveal-armed") && !card.classList.contains("reveal-in")) {
          card.classList.remove("reveal-armed");
          delete card.dataset.revealed;
        }
      }
    };
  }, [root]);
}
