import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, hasLocale, LOCALE_COOKIE, LOCALES, localeOf, type Locale } from "@/i18n/config";

/** Язык для адреса без языка: последний выбор (cookie), затем язык браузера, затем русский. */
function pickLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (hasLocale(saved)) return saved;
  const accepted = (request.headers.get("accept-language") ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().slice(0, 2).toLowerCase());
  return accepted.find((tag): tag is Locale => LOCALES.includes(tag as Locale)) ?? DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const locale = localeOf(pathname);
  if (locale) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Всё, кроме служебных файлов Next.js и файлов с расширением (иконки, картинки).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
