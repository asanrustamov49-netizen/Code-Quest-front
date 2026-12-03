/** 1240 → «1 240». */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(value);
}

/** Русское склонение: plural(5, ["день", "дня", "дней"]) → «дней». */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

/** "2026-12-03T10:15:00Z" → «3 декабря 2026». */
export function formatDate(iso: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }): string {
  return new Intl.DateTimeFormat("ru-RU", options).format(new Date(iso));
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
