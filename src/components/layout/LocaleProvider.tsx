"use client";

import { createContext, useEffect, type ReactNode } from "react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ru";

export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);
/** Словарь текущего языка. Кладёт DictionaryProvider — в браузер приходит только словарь текущего языка. */
export const DictionaryContext = createContext<Dictionary | null>(null);

/** Язык страницы из адреса — для текстов, ссылок и запросов к API. Запоминается в cookie для адресов без языка. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  useEffect(() => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  }, [locale]);
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}
