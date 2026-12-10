"use client";

import { useRef, type ReactNode } from "react";
import { useAutoReveal } from "@/hooks/ui/useAutoReveal";
import type { Stats } from "@/types/auth";
import { CatCompanion } from "./CatCompanion";
import { Header, type ShellUser } from "./Header";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { getNavItems } from "./navigation";
import { usePrefetchSections } from "@/hooks/navigation/usePrefetchSections";
import { pageKeyFor, usePagePalette } from "@/hooks/settings/usePagePalette";
import { stripLocale } from "@/i18n/config";
import { usePathname } from "next/navigation";
import { Snowfall } from "./Snowfall";

/**
 * Каркас защищённых страниц: боковое меню (десктоп) / нижняя панель (телефон), шапка и
 * область содержимого на светлом фоне. Данные приходят пропсами от страницы — сама
 * страница получает их хуками (`hooks/`), каркас ничего не запрашивает.
 */
type Props = {
  title: string;
  user: ShellUser | null;
  stats: Pick<Stats, "xp" | "level" | "streakCurrent"> | null;
  courseId?: number | null;
  onLogout?: () => void;
  headerActions?: ReactNode;
  /** `wide` — шире обычного (редактор кода, карта курса); `full` — вся доступная ширина; `bleed` — без отступов, страница сама занимает всю область (чат наставника). */
  width?: "default" | "wide" | "full" | "bleed";
  /** Кот-компаньон в углу. Выключен там, где у страницы свой кот (урок, наставник). */
  companion?: boolean;
  children: ReactNode;
};

export function AppShell({ title, user, stats, courseId = null, onLogout, headerActions, width = "default", companion = true, children }: Props) {
  const admin = user?.role === "admin";
  const mainRef = useRef<HTMLElement>(null);
  // своя палитра раздела (настройки → «Палитра разделов»): только область содержимого, меню и шапка — как у сайта
  const page = pageKeyFor(stripLocale(usePathname()));
  const { palettes } = usePagePalette();
  const pageAccent = page ? palettes[page] : undefined;
  useAutoReveal(mainRef);
  usePrefetchSections(
    [...getNavItems(courseId, admin).filter((item) => item.available).map((item) => item.href), "/settings"],
    courseId,
  );
  return (
    <div className="flex min-h-dvh flex-1">
      <Sidebar stats={stats} user={user} courseId={courseId} admin={user?.role === "admin"} onLogout={onLogout} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} user={user} stats={stats} actions={headerActions} courseId={courseId} />
        <main
          ref={mainRef}
          id="main"
          data-accent={pageAccent}
          className={width === "bleed" ? "flex flex-1 flex-col bg-paper pb-[var(--mnav-h)] lg:pb-0" : "flex-1 bg-paper px-4 pt-5 pb-24 sm:px-6 sm:pt-8 lg:px-10 lg:pb-12"}
        >
          {width === "bleed" ? (
            <div className="page-enter flex flex-1 flex-col">{children}</div>
          ) : (
            <div className={width === "full" ? "page-enter" : width === "wide" ? "shell-content shell-wide page-enter mx-auto" : "shell-content page-enter mx-auto"}>{children}</div>
          )}
        </main>
      </div>
      <MobileNav courseId={courseId} />
      <Snowfall />
      {companion && user && <CatCompanion />}
    </div>
  );
}
