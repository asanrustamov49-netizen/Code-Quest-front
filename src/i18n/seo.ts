import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./config";

/** Адрес сайта для canonical, hreflang, sitemap и Open Graph (без / в конце). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://codequest-kg.vercel.app").replace(/\/$/, "");

/** Тег языка для Open Graph. */
export const OG_LOCALE: Record<Locale, string> = { ky: "ky_KG", ru: "ru_RU", en: "en_US" };

/** Адреса одной страницы на всех языках: "/auth" → { ky: "/ky/auth", …, "x-default": "/ru/auth" }. */
export function languageUrls(path = ""): Record<string, string> {
  const urls: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}/${l}${path}`]));
  urls["x-default"] = `${SITE_URL}/${DEFAULT_LOCALE}${path}`;
  return urls;
}

/** Публичная страница: индексируется, canonical на свой язык и ссылки на остальные языки. */
export function publicPage(lang: Locale, path = ""): Pick<Metadata, "alternates" | "robots"> {
  return {
    alternates: { canonical: `${SITE_URL}/${lang}${path}`, languages: languageUrls(path) },
    robots: { index: true, follow: true },
  };
}
