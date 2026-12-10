import { stripLocale } from "@/i18n/config";
import { Bell, Cat, FolderKanban, House, Settings, ShieldCheck, Map as MapIcon, Swords, Trophy, UserRound, type LucideIcon } from "lucide-react";

/**
 * Разделы приложения. `mobile: false` — нет в нижней панели телефона (место на 5 пунктов).
 * `sidebar: false` — нет в сайдбаре (профиль и настройки открываются из меню аккаунта).
 * Группы сайдбара: «Обзор» (главная, уведомления, админка) и «Обучение» (курс, практика, кот-наставник).
 * `available: false` — страница ещё не сделана: пункт виден, но не ссылка (без перехода в 404).
 * Готова страница — поставить `true`.
 */
export type NavKey = "dashboard" | "course" | "projects" | "arena" | "achievements" | "mentor" | "notifications" | "settings" | "profile" | "admin";
export type NavGroup = "overview" | "learning";
export type NavItem = { href: string; key: NavKey; icon: LucideIcon; mobile: boolean; sidebar?: boolean; available: boolean; group: NavGroup };
export const NAV_GROUPS: NavGroup[] = ["overview", "learning"];

/** `admin` — пункт «Админка» (только роль admin; на телефоне — ссылка в профиле). */
export function getNavItems(courseId: number | null, admin = false): NavItem[] {
  const items: NavItem[] = [
    { href: "/dashboard", key: "dashboard", icon: House, mobile: true, available: true, group: "overview" },
    { href: "/notifications", key: "notifications", icon: Bell, mobile: false, available: true, group: "overview" },
    { href: `/courses/${courseId}`, key: "course", icon: MapIcon, mobile: true, available: courseId !== null, group: "learning" },
    { href: "/projects", key: "projects", icon: FolderKanban, mobile: true, available: true, group: "learning" },
    { href: "/arena", key: "arena", icon: Swords, mobile: false, available: true, group: "learning" },
    { href: "/achievements", key: "achievements", icon: Trophy, mobile: true, available: true, group: "learning" },
    { href: "/mentor", key: "mentor", icon: Cat, mobile: false, available: true, group: "learning" },
    { href: "/settings", key: "settings", icon: Settings, mobile: false, sidebar: false, available: true, group: "overview" },
    { href: "/profile", key: "profile", icon: UserRound, mobile: true, sidebar: false, available: true, group: "overview" },
  ];
  if (admin) items.push({ href: "/admin", key: "admin", icon: ShieldCheck, mobile: false, available: true, group: "overview" });
  return items;
}

/** Активен ли пункт: точное совпадение или вложенный путь. `pathname` — с языком (/ky/courses/1). */
export function isActive(pathname: string, href: string): boolean {
  pathname = stripLocale(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}
