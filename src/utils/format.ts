import { INTL_LOCALE, type Locale } from "@/i18n/config";

/** 1240 → «1 240» (ru) / «1,240» (en). */
export function formatNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale]).format(value);
}

/** Кыргызские названия: в браузерах без данных Intl для ky дата иначе выходит по-русски. */
const KY_MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
const KY_WEEKDAYS = ["жек.", "дүй.", "шейш.", "шарш.", "бейш.", "жума", "ишм."];

/** "2026-12-03T10:15:00Z" → «3 декабря 2026» (ru), «December 3, 2026» (en), «2026-ж. 3-декабрь» (ky). */
export function formatDate(
  locale: Locale,
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  const date = new Date(iso);
  if (locale !== "ky" || Intl.DateTimeFormat.supportedLocalesOf("ky").length > 0) {
    return new Intl.DateTimeFormat(INTL_LOCALE[locale], options).format(date);
  }
  // Части даты — в нужном часовом поясе, названия — свои.
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: options.timeZone, year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(part("weekday"));
  const text = [options.year ? `${part("year")}-ж.` : "", `${part("day")}-${KY_MONTHS[Number(part("month")) - 1]}`].filter(Boolean).join(" ");
  return options.weekday && weekday >= 0 ? `${KY_WEEKDAYS[weekday]}, ${text}` : text;
}

/** Сегодняшняя дата "YYYY-MM-DD" в часовом поясе пользователя — как `lastActiveDate` у backend. */
export function todayIn(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat("en-CA").format(new Date());
  }
}

/**
 * Прогресс внутри уровня по правилу backend: уровень L начинается с 50·(L−1)² XP,
 * следующий — с 50·L² XP (docs/API.md, «Геймификация»).
 */
export function levelProgress(xp: number, level: number): { current: number; needed: number } {
  const start = 50 * (level - 1) ** 2;
  const end = 50 * level ** 2;
  return { current: Math.max(0, xp - start), needed: end - start };
}

/** «5 минут назад» / «вчера»; старше недели — дата. `justNow` — для разницы меньше минуты. */
export function formatRelative(locale: Locale, iso: string, justNow: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  if (Math.abs(diff) < 60) return justNow;
  if (Math.abs(diff) > 7 * 86400 || Intl.RelativeTimeFormat.supportedLocalesOf(INTL_LOCALE[locale]).length === 0) {
    return formatDate(locale, iso, { day: "numeric", month: "long" });
  }
  const rtf = new Intl.RelativeTimeFormat(INTL_LOCALE[locale], { numeric: "auto" });
  if (Math.abs(diff) < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (Math.abs(diff) < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}
