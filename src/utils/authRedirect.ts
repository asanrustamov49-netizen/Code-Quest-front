import { stripLocale } from "@/i18n/config";

/** Куда вести после входа, если адрес не передан. */
export const AFTER_LOGIN_PATH = "/dashboard";

/**
 * Безопасный адрес возврата из `?next=`: только путь внутри сайта.
 * `//evil.com` и `https://…` отбрасываются — иначе после входа ученика можно увести на чужой сайт.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (next) next = stripLocale(next);
  if (!next || !next.startsWith("/") || next.startsWith("//")) return AFTER_LOGIN_PATH;
  // Браузер выбрасывает из URL табы и переводы строк («/\t/evil.com» → «//evil.com») и читает «\» как «/».
  if (/[\u0000- \u007f\\]/.test(next)) return AFTER_LOGIN_PATH;
  if (next === "/auth" || next.startsWith("/auth?")) return AFTER_LOGIN_PATH;
  return next;
}

export function loginUrl(next: string): string {
  return `/auth?next=${encodeURIComponent(next)}`;
}
