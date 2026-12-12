import type { Locale } from "../config";
import en from "./en";
import ky from "./ky";
import ru, { type Dictionary } from "./ru";

export type { Dictionary };

/**
 * Все три словаря — только для серверного кода (метаданные страниц).
 * В браузер словарь приходит через DictionaryProvider, только текущий язык.
 */
export const DICTIONARIES: Record<Locale, Dictionary> = { ky, ru, en };
