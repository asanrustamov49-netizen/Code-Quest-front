/** Языки интерфейса. Язык — первый сегмент адреса: /ky/dashboard, /ru/dashboard, /en/dashboard. */
export const LOCALES = ["ky", "ru", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ru";
/** Cookie с последним выбранным языком: по нему proxy достраивает адрес без языка. */
export const LOCALE_COOKIE = "codequest.locale";

export const LOCALE_NAMES: Record<Locale, string> = { ky: "Кыргызча", ru: "Русский", en: "English" };
/** Тег для Intl: числа, даты, склонения. */
export const INTL_LOCALE: Record<Locale, string> = { ky: "ky-KG", ru: "ru-RU", en: "en-US" };

export function hasLocale(value: string | null | undefined): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** Язык из начала пути: "/ky/arena" → "ky". */
export function localeOf(path: string): Locale | null {
  const first = path.split("/")[1];
  return hasLocale(first) ? first : null;
}

/** Путь без языка: "/ky/arena?x=1" → "/arena?x=1". */
export function stripLocale(path: string): string {
  const locale = localeOf(path);
  if (!locale) return path;
  const rest = path.slice(locale.length + 1);
  return rest === "" || rest.startsWith("?") || rest.startsWith("#") ? `/${rest}` : rest;
}

/** Внутренний путь с языком: "/arena" → "/ky/arena". Путь с языком меняет язык на нужный. */
export function withLocale(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const bare = stripLocale(path);
  return bare === "/" ? `/${locale}` : bare.startsWith("/?") || bare.startsWith("/#") ? `/${locale}${bare.slice(1)}` : `/${locale}${bare}`;
}
