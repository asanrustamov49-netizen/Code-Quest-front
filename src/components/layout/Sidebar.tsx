"use client";

import { ChevronDown, LogOut, Zap } from "lucide-react";
import Link from "@/components/ui/Link";
import { usePathname } from "next/navigation";
import { useState, type FocusEvent, type PointerEvent } from "react";
import type { Stats } from "@/types/auth";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useNavGroups } from "@/hooks/ui/useNavGroups";
import { useSidebarMini } from "@/hooks/ui/useSidebarMini";
import { cn } from "@/utils/cn";
import { formatNumber, levelProgress } from "@/utils/format";
import type { ShellUser } from "./Header";
import { AccountMenu } from "./AccountMenu";
import { Logo } from "./Logo";
import { MentorChatList } from "./MentorChatList";
import { NavPendingSpinner } from "./NavProgress";
import { NAV_GROUPS, getNavItems, isActive } from "./navigation";

type Props = {
  stats: Pick<Stats, "xp" | "level"> | null;
  user?: ShellUser | null;
  courseId: number | null;
  admin?: boolean;
  onLogout?: () => void;
};

/**
 * Боковое меню на широких экранах: разделы по группам (каждую можно свернуть), карточка уровня
 * и строка пользователя. Кнопка сворачивания всего меню — в шапке, рядом с названием страницы.
 */
export function Sidebar({ stats, user = null, courseId, admin = false, onLogout }: Props) {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const { mini } = useSidebarMini();
  const groups = useNavGroups();
  const progress = stats ? levelProgress(stats.xp, stats.level) : null;
  const items = getNavItems(courseId, admin).filter((item) => item.sidebar !== false);
  // Подсказка свёрнутого меню: одна на весь сайдбар, position: fixed (overflow сайдбара её не обрежет).
  const [tip, setTip] = useState<{ text: string; y: number } | null>(null);
  const showTip = (e: PointerEvent | FocusEvent) => {
    if (!mini) return;
    // открыто меню аккаунта — подсказки не мешают
    if (document.querySelector('[data-account-menu][aria-expanded="true"]')) return setTip(null);
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]");
    if (!el) return setTip(null);
    const r = el.getBoundingClientRect();
    setTip({ text: el.dataset.tip ?? "", y: r.top + r.height / 2 });
  };
  const hideTip = () => setTip(null);

  return (
    <aside onPointerOver={showTip} onPointerLeave={hideTip} onPointerDown={hideTip} onFocus={showTip} onBlur={hideTip} onScroll={hideTip} className="app-sidebar sticky top-0 z-40 hidden h-dvh shrink-0 flex-col overflow-y-auto border-r border-line bg-surface px-4 pt-6 pb-4 lg:flex">
      <Logo href="/dashboard" compact={mini} className="sb-center sb-logo h-10 px-3" />

      <nav aria-label={t.nav.label} className="mt-6 flex flex-col gap-3">
        {NAV_GROUPS.map((group, gi) => {
          const groupItems = items.filter((item) => item.group === group);
          if (!groupItems.length) return null;
          const open = groups.isOpen(group);
          const name = t.nav.groups[group];
          const bodyId = `sb-group-${group}`;
          // активный раздел в свёрнутой группе: подсвечиваем заголовок, чтобы не потерять, где ты
          const hasActive = groupItems.some((item) => item.available && isActive(pathname, item.href));
          return (
            <section key={group} aria-label={name}>
              {gi > 0 && <hr className="sb-group-rule mx-2 mb-3 border-line" />}
              <button
                type="button"
                onClick={() => groups.toggle(group)}
                aria-expanded={open}
                aria-controls={bodyId}
                className={cn(
                  "sb-group-head flex h-8 w-full items-center justify-between rounded-control px-3 text-xs font-medium transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  !open && hasActive ? "text-primary" : "text-ink-3",
                )}
              >
                {name}
                <ChevronDown className={cn("size-4 transition-transform duration-300 motion-reduce:transition-none", !open && "-rotate-90")} aria-hidden />
              </button>
              <div id={bodyId} className="sb-group-body" data-open={open} inert={!open && !mini ? true : undefined}>
                <ul className="flex flex-col gap-0.5 pt-1">
                  {groupItems.map(({ href, key, icon: Icon, available }) => {
                    const label = t.nav[key];
                    if (!available) {
                      return (
                        <li key={key}>
                          <span aria-disabled="true" data-tip={t.nav.soonTitle(label)} title={mini ? undefined : t.nav.soonTitle(label)} className="sb-item sb-center flex h-10 cursor-not-allowed items-center gap-3 rounded-control px-3 text-[15px] text-ink-3">
                            <Icon className="size-5 shrink-0" aria-hidden />
                            <span className="sb-label">{label}</span>
                            <span className="sb-hide ml-auto rounded-md bg-sunken px-1.5 text-xs text-ink-3">{t.nav.soon}</span>
                          </span>
                        </li>
                      );
                    }
                    const active = isActive(pathname, href);
                    return (
                      <li key={key}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          data-tip={label}
                          aria-label={mini ? label : undefined}
                          className={cn(
                            "sb-item sb-center relative flex h-10 items-center gap-3 rounded-control px-3 text-[15px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                            active ? "nav-pill-active font-medium text-primary" : "text-ink-2 hover:bg-sunken hover:text-ink",
                          )}
                        >
                          <Icon className="size-5 shrink-0" aria-hidden />
                          <span className="sb-label">{label}</span>
                          <NavPendingSpinner className="sb-hide ml-auto" />
                        </Link>
                        {/* под «Кот-наставником» — сохранённые чаты с ним (в свёрнутом меню скрыты) */}
                        {key === "mentor" && !mini && <MentorChatList />}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3 pt-6">
        {stats && progress && (
          <div className="sb-level rounded-card bg-sunken p-4" data-tip={`${t.shell.level(stats.level)} · ${formatNumber(locale, stats.xp)} XP`}>
            <div className="sb-center flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-control tile-violet" aria-hidden>
                <Zap className="size-4.5" />
              </span>
              <div className="sb-hide min-w-0">
                <p className="text-sm font-semibold text-ink">{t.shell.level(stats.level)}</p>
                <p className="font-mono text-xs text-ink-3">{formatNumber(locale, stats.xp)} XP</p>
              </div>
            </div>
            <ProgressBar
              className="sb-hide mt-3"
              value={progress.current}
              max={progress.needed}
              tone="violet"
              size="sm"
              label={t.shell.toLevel(stats.level + 1)}
              valueText={t.shell.xpOf(progress.current, progress.needed)}
            />
            <p className="sb-hide mt-2 text-xs text-ink-3">
              {t.shell.toLevelLeft(stats.level + 1, formatNumber(locale, progress.needed - progress.current))}
            </p>
          </div>
        )}
        {(user || onLogout) && (
          <div className="sb-foot flex items-center gap-2 border-t border-line pt-3">
            {user && (
              <div data-tip={user.name} className="min-w-0 flex-1">
                <AccountMenu user={user} onLogout={onLogout} />
              </div>
            )}
            {!user && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label={t.shell.logout}
                title={t.shell.logout}
                className="grid h-10 w-full shrink-0 place-items-center justify-items-start rounded-control px-3 text-ink-3 hover:bg-sunken hover:text-ink"
              >
                <LogOut className="size-[18px]" aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
      {mini && (
        <div
          role="tooltip"
          aria-hidden
          className="sb-tip pointer-events-none fixed left-[calc(var(--sb-w)+10px)] z-[60] rounded-control bg-ink px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-paper shadow-[0_8px_24px_-8px_var(--c-shadow)]"
          data-show={tip ? "true" : "false"}
          style={{ top: tip?.y ?? 0 }}
        >
          {tip?.text}
        </div>
      )}
    </aside>
  );
}
