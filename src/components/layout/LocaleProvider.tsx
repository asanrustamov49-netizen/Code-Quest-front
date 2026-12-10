"use client";

import { createContext, useEffect, type ReactNode } from "react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "@/i18n/config";

export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Язык страницы из адреса — для текстов, ссылок и запросов к API. Запоминается в cookie для адресов без языка. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  useEffect(() => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  }, [locale]);
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}
