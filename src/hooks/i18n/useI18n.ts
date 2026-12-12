"use client";

import { use, useMemo } from "react";
import { DictionaryContext, LocaleContext } from "@/components/layout/LocaleProvider";
import { withLocale } from "@/i18n/config";

/** Текущий язык, его словарь `t` и `path("/arena")` → "/ky/arena". */
export function useI18n() {
  const locale = use(LocaleContext);
  const t = use(DictionaryContext);
  if (!t) throw new Error("useI18n: нет провайдера словаря (DictionaryProvider в app/[lang]/layout.tsx)");
  return useMemo(() => ({ locale, t, path: (to: string) => withLocale(locale, to) }), [locale, t]);
}
