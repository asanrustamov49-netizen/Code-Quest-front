"use client";

import { useSyncExternalStore } from "react";
import { SIDEBAR_STORAGE_KEY } from "@/components/layout/themeScript";

/**
 * Свёрнутый сайдбар (только иконки). Состояние — атрибут data-sidebar="mini" на <html>: его ставит
 * themeScript до отрисовки, поэтому ширина не прыгает при переходах. Анимация ширины включается
 * классом sb-anim только на время нажатия.
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sidebar"] });
  return () => observer.disconnect();
}

const getSnapshot = () => document.documentElement.dataset.sidebar === "mini";

export function useSidebarMini() {
  const mini = useSyncExternalStore(subscribe, getSnapshot, () => false);
  const toggle = () => {
    const d = document.documentElement;
    d.classList.add("sb-anim");
    window.setTimeout(() => d.classList.remove("sb-anim"), 450);
    if (mini) delete d.dataset.sidebar;
    else d.dataset.sidebar = "mini";
    try {
      if (mini) localStorage.removeItem(SIDEBAR_STORAGE_KEY);
      else localStorage.setItem(SIDEBAR_STORAGE_KEY, "mini");
    } catch {
      // приватный режим: до перезагрузки
    }
  };
  return { mini, toggle };
}
