import { FolderKanban, House, Map as MapIcon, Swords, Trophy, UserRound, type LucideIcon } from "lucide-react";

/**
 * Разделы приложения. `mobile: false` — нет в нижней панели телефона (место на 5 пунктов).
 * `available: false` — страница ещё не сделана: пункт виден, но не ссылка (без перехода в 404).
 * Готова страница — поставить `true`.
 */
export type NavItem = { href: string; label: string; icon: LucideIcon; mobile: boolean; available: boolean };

export function getNavItems(courseId: number | null): NavItem[] {
  return [
    { href: "/dashboard", label: "Главная", icon: House, mobile: true, available: true },
    { href: `/courses/${courseId}`, label: "Карта курса", icon: MapIcon, mobile: true, available: courseId !== null },
    { href: "/projects", label: "Проекты", icon: FolderKanban, mobile: true, available: false },
    { href: "/arena", label: "Code Arena", icon: Swords, mobile: false, available: false },
    { href: "/achievements", label: "Достижения", icon: Trophy, mobile: true, available: false },
    { href: "/profile", label: "Профиль", icon: UserRound, mobile: true, available: false },
  ];
}

/** Активен ли пункт: точное совпадение или вложенный путь (/courses/1 для /courses/1). */
export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
