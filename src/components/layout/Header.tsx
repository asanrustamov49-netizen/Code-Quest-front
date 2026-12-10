"use client";

import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import type { Stats, User, UserRole } from "@/types/auth";
import { Avatar } from "@/components/ui/Avatar";
import { StatChip } from "@/components/ui/StatChip";
import { BoltIcon, FlameIcon } from "@/components/ui/LiveIcons";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useSidebarMini } from "@/hooks/ui/useSidebarMini";
import { usePageTrail } from "@/hooks/ui/usePageTrail";
import { stripLocale } from "@/i18n/config";
import { Garland } from "./Garland";
import { SnowMenu } from "./SnowMenu";
import { formatNumber } from "@/utils/format";
import { Guide } from "./Guide";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NotificationsMenu } from "./NotificationsMenu";
import { QuickSearch } from "./QuickSearch";
import { Logo } from "./Logo";
import { isActive } from "./navigation";
import { ThemeToggle } from "./ThemeToggle";

/** Пользователь в каркасе: имя и аватар из профиля. */
export type ShellUser = Pick<User, "name"> & {
  email?: string;
  avatar?: string | null;
  photo?: string | null;
  role?: UserRole;
};

type Props = {
  title: string;
  user: ShellUser | null;
  stats: Pick<Stats, "xp" | "level" | "streakCurrent"> | null;
  /** Дополнительные действия справа (например, кнопка AI Mentor в уроке). */
  actions?: ReactNode;
  courseId?: number | null;
};

/** Верхняя строка: заголовок страницы, серия и XP, тема, аватар. На телефоне — с логотипом. */
export function Header({
  title,
  user,
  stats,
  actions,
  courseId = null,
}: Props) {
  const { t, locale } = useI18n();
  const { mini, toggle } = useSidebarMini();
  const pathname = usePathname();
  const home = isActive(pathname, "/dashboard");
  // путь — по истории вкладки: две предыдущие страницы; при первом заходе — «Главная»
  const trail = usePageTrail(stripLocale(pathname), title);
  const crumbs = trail.length > 0 ? trail : home ? [] : [{ href: "/dashboard", title: t.nav.dashboard }];
  const ToggleIcon = mini ? PanelLeftOpen : PanelLeftClose;
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 px-4 sm:px-6 lg:px-10">
      <Garland />
      <div className="flex h-16 items-center gap-3 lg:h-[72px]">
        {/* слева: меню и путь, по центру: поиск, справа: действия — левая и правая части равной ширины */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Logo href="/dashboard" compact className="lg:hidden" />
          {/* на широком экране: кнопка сворачивания меню | путь «Главная › Раздел» */}
          <button
            type="button"
            onClick={toggle}
            aria-label={mini ? t.nav.expand : t.nav.collapse}
            title={mini ? t.nav.expand : t.nav.collapse}
            className="hidden size-9 shrink-0 place-items-center rounded-control text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:grid"
          >
            <ToggleIcon className="size-[18px]" aria-hidden />
          </button>
          <span
            aria-hidden
            className="hidden h-5 w-px shrink-0 bg-line lg:block"
          />
          <nav
            aria-label={t.shell.breadcrumb}
            className="sr-only min-w-0 flex-1 sm:not-sr-only"
          >
            <ol className="flex min-w-0 items-center gap-1.5">
              {crumbs.map((c) => (
                <li key={c.href} className="hidden min-w-0 shrink items-center gap-1.5 lg:flex">
                  <Link
                    href={c.href}
                    title={c.title}
                    className="max-w-40 truncate rounded-md text-sm text-ink-3 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    {c.title}
                  </Link>
                  <ChevronRight className="size-3.5 shrink-0 text-ink-3" aria-hidden />
                </li>
              ))}
              <li className="min-w-0">
                <h1
                  aria-current="page"
                  className="truncate text-lg font-semibold tracking-tight text-ink sm:text-xl lg:text-[15px]"
                >
                  {title}
                </h1>
              </li>
            </ol>
          </nav>
        </div>
        <QuickSearch courseId={courseId} admin={user?.role === "admin"} />
        <div className="flex items-center justify-end gap-2 lg:flex-1 lg:gap-2.5">
          {stats && (
            <div className="flex items-center gap-2">
              <StatChip
                className="max-[400px]:hidden"
                icon={<FlameIcon active={stats.streakCurrent > 0} />}
                tone={stats.streakCurrent > 0 ? "warning" : "neutral"}
                value={stats.streakCurrent}
                label={t.shell.streak(stats.streakCurrent)}
              />
              <StatChip
                icon={<BoltIcon value={stats.xp} />}
                tone="violet"
                value={formatNumber(locale, stats.xp)}
                label={t.shell.xpLevel(
                  formatNumber(locale, stats.xp),
                  stats.level,
                )}
              />
            </div>
          )}
          {actions}
          <SnowMenu />
          <Guide courseId={courseId} />
          {user && <NotificationsMenu />}
          <LocaleSwitcher saveToProfile={user !== null} />
          <ThemeToggle />
          {user && (
            <Link
              href="/profile"
              aria-label={t.shell.profileOf(user.name)}
              title={t.shell.profile}
              className="hidden rounded-full sm:block lg:hidden"
            >
              <Avatar
                name={user.name}
                avatar={user.avatar}
                photo={user.photo}
                size="sm"
              />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
