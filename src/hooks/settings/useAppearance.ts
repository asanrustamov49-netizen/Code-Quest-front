"use client";

import { useSyncExternalStore } from "react";
import { withThemeTransition } from "@/components/layout/themeTransition";
import { APPEARANCE_STORAGE_KEY, THEME_STORAGE_KEY } from "@/components/layout/themeScript";

/** Настройки внешнего вида: хранятся в браузере (localStorage), применяются атрибутами data-* на <html>. */
export const APPEARANCE_OPTIONS = {
  theme: ["system", "light", "dark"],
  accent: ["cobalt", "violet", "teal", "rose", "amber", "forest", "sky", "grape", "slate"],
  text: ["sm", "md", "lg"],
  motion: ["full", "reduce"],
  cat: ["on", "off"],
  wash: ["on", "off"],
  /** Логотип, кот и значки опыта: в цвете палитры (`live`) или всегда в фирменном кобальте (`fixed`). */
  brand: ["live", "fixed"],
  /** Скругления: мягкие (`soft`) или строгие острые углы (`sharp`). */
  corners: ["soft", "sharp"],
  /** Повышенный контраст второстепенного текста и рамок. */
  contrast: ["normal", "high"],
  /** Подчёркивание ссылок в тексте. */
  links: ["plain", "underline"],
  /** Перенос длинных строк в блоках кода вместо горизонтальной прокрутки. */
  codewrap: ["off", "on"],
  /** Подсказки сочетаний клавиш рядом с кнопками и полями. */
  kbd: ["on", "off"],
  /** Отправка вопроса коту: Enter или Ctrl+Enter. */
  send: ["enter", "ctrl"],
  /** Снегопад поверх кабинета и его вид: плотность, скорость, форма снежинок. */
  snow: ["off", "on"],
  density: ["light", "medium", "heavy"],
  speed: ["slow", "normal", "fast"],
  flake: ["dots", "flakes"],
  /** Гирлянда по верхнему краю шапки. */
  garland: ["off", "on"],
} as const;

type Options = typeof APPEARANCE_OPTIONS;
export type AppearanceKey = keyof Options;
export type Appearance = { [K in AppearanceKey]: Options[K][number] };
type StoredKey = Exclude<AppearanceKey, "theme">;

const DEFAULTS: Appearance = {
  theme: "system",
  accent: "cobalt",
  text: "md",
  motion: "full",
  cat: "on",
  wash: "on",
  brand: "live",
  corners: "soft",
  contrast: "normal",
  links: "plain",
  codewrap: "off",
  kbd: "on",
  send: "enter",
  snow: "off",
  density: "medium",
  speed: "normal",
  flake: "flakes",
  garland: "off",
};
const STORED: StoredKey[] = ["accent", "text", "motion", "cat", "wash", "brand", "corners", "contrast", "links", "codewrap", "kbd", "send", "snow", "density", "speed", "flake", "garland"];
const ATTRS = ["data-theme", ...STORED.map((k) => `data-${k}`)];

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ATTRS });
  return () => observer.disconnect();
}

function readStoredTheme(): Appearance["theme"] {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

// Снимок — строка, чтобы useSyncExternalStore сравнивал по значению.
function getSnapshot() {
  const d = document.documentElement.dataset;
  return [readStoredTheme(), d.theme ?? "", ...STORED.map((k) => d[k] ?? "")].join("|");
}

function parse(snapshot: string): Appearance {
  const [theme, , ...rest] = snapshot.split("|");
  const result = { ...DEFAULTS, theme: theme as Appearance["theme"] };
  STORED.forEach((k, i) => {
    const v = rest[i];
    if (v && (APPEARANCE_OPTIONS[k] as readonly string[]).includes(v)) (result as Record<string, string>)[k] = v;
  });
  return result;
}

/**
 * Тема и цвет меняются с анимацией «растекания» (View Transition, ~1 с; пока она идёт, страница не
 * принимает нажатия). Переключатели применяются сразу — их можно щёлкать подряд.
 */
function save(next: Appearance, prev: Appearance) {
  if (next.theme !== prev.theme || next.accent !== prev.accent) withThemeTransition(() => apply(next));
  else apply(next);
}

function apply(next: Appearance) {
  const d = document.documentElement;
  const stored: Partial<Record<StoredKey, string>> = {};
  for (const k of STORED) {
    if (next[k] === DEFAULTS[k]) delete d.dataset[k];
    else d.dataset[k] = stored[k] = next[k];
  }
  const theme = next.theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : next.theme;
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(stored));
    if (next.theme === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, next.theme);
  } catch {
    // приватный режим: настройки действуют до перезагрузки
  }
  // тема последней: смена data-theme уведомит и этот хук, и переключатель темы в шапке
  d.dataset.theme = theme;
}

export function useAppearance() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const appearance = snapshot ? parse(snapshot) : DEFAULTS;
  const set = <K extends AppearanceKey>(key: K, value: Appearance[K]) => save({ ...appearance, [key]: value }, appearance);
  const reset = () => save(DEFAULTS, appearance);
  const isDefault = STORED.every((k) => appearance[k] === DEFAULTS[k]) && appearance.theme === DEFAULTS.theme;
  return { appearance, ready: snapshot !== "", set, reset, isDefault };
}
