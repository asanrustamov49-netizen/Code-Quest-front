import type { Locale } from "../config";
import achievements from "./achievements";
import admin from "./admin";
import auth from "./auth";
import course from "./course";
import common from "./common";
import dashboard from "./dashboard";
import landing from "./landing";
import lesson from "./lesson";
import pages from "./pages";
import shell from "./shell";

function pick(locale: Locale) {
  return { ...common[locale], auth: auth[locale], dashboard: dashboard[locale], course: course[locale], achievements: achievements[locale], admin: admin[locale], lesson: lesson[locale], landing: landing[locale], ...pages[locale], ...shell[locale] };
}

export type Dictionary = ReturnType<typeof pick>;

export const DICTIONARIES: Record<Locale, Dictionary> = { ky: pick("ky"), ru: pick("ru"), en: pick("en") };
