"use client";

import { use, type ReactNode } from "react";
import { DictionaryContext } from "@/components/layout/LocaleProvider";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ru";

/** Отдельный файл на язык: браузер скачивает словарь только текущего языка. */
const LOADERS: Record<Locale, () => Promise<{ default: Dictionary }>> = {
  ru: () => import("@/i18n/dictionaries/ru"),
  ky: () => import("@/i18n/dictionaries/ky"),
  en: () => import("@/i18n/dictionaries/en"),
};

const cache = new Map<Locale, Promise<Dictionary>>();

function load(locale: Locale): Promise<Dictionary> {
  let promise = cache.get(locale);
  if (!promise) {
    promise = LOADERS[locale]().then((m) => m.default);
    cache.set(locale, promise);
  }
  return promise;
}

/** Словарь текущего языка для useI18n. На сервере готов сразу, в браузере — до гидрации страницы. */
export function DictionaryProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const dictionary = use(load(locale));
  return <DictionaryContext value={dictionary}>{children}</DictionaryContext>;
}
