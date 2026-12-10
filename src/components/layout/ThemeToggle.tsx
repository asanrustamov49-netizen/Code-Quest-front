"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { cn } from "@/utils/cn";
import { THEME_STORAGE_KEY } from "./themeScript";
import { withThemeTransition } from "./themeTransition";
import { useI18n } from "@/hooks/i18n/useI18n";

type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);
  const { t } = useI18n();
  const next: Theme = theme === "dark" ? "light" : "dark";

  // Панель браузера на телефоне — в цвет выбранной темы, а не системной (метатеги theme-color из layout).
  useEffect(() => {
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--c-paper").trim();
    if (!paper) return;
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = paper;
  }, [theme]);

  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        withThemeTransition(() => (document.documentElement.dataset.theme = next), { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // приватный режим: тема просто не запомнится
        }
      }}
      aria-label={next === "dark" ? t.shell.themeDark : t.shell.themeLight}
      className={cn("grid size-9 place-items-center rounded-control text-ink-2 hover:bg-sunken hover:text-ink", className)}
    >
      {theme === "dark" ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </button>
  );
}
