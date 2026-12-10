"use client";

import { use, useMemo } from "react";
import { LocaleContext } from "@/components/layout/LocaleProvider";
import { withLocale } from "@/i18n/config";
import { DICTIONARIES } from "@/i18n/dictionaries";

/** Текущий язык, его словарь `t` и `path("/arena")` → "/ky/arena". */
export function useI18n() {
  const locale = use(LocaleContext);
  return useMemo(() => ({ locale, t: DICTIONARIES[locale], path: (to: string) => withLocale(locale, to) }), [locale]);
}
