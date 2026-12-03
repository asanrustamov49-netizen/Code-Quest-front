"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Stats } from "@/types/auth";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/utils/cn";
import { formatNumber, levelProgress } from "@/utils/format";
import { Logo } from "./Logo";
import { getNavItems, isActive } from "./navigation";

type Props = { stats: Pick<Stats, "xp" | "level"> | null; courseId: number | null; onLogout?: () => void };

/** Боковое меню на широких экранах: разделы, уровень с прогрессом до следующего, выход. */
export function Sidebar({ stats, courseId, onLogout }: Props) {
  const pathname = usePathname();
  const progress = stats ? levelProgress(stats.xp, stats.level) : null;

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-5 lg:flex">
      <Logo href="/dashboard" className="px-2" />

      <nav aria-label="Разделы" className="mt-8 flex flex-col gap-1">
        {getNavItems(courseId).map(({ href, label, icon: Icon, available }) => {
          if (!available) {
            return (
              <span
                key={label}
                aria-disabled="true"
                className="flex h-11 cursor-not-allowed items-center gap-3 rounded-control px-3 text-[15px] text-ink-3"
              >
                <Icon className="size-5 shrink-0" aria-hidden />
                {label}
                <span className="ml-auto rounded bg-sunken px-1.5 text-[11px] text-ink-3">скоро</span>
              </span>
            );
          }
          const active = isActive(pathname, href);
          return (
            <Link
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-control px-3 text-[15px] transition-colors",
                active ? "bg-primary-soft font-medium text-primary" : "text-ink-2 hover:bg-sunken hover:text-ink",
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        {stats && progress && (
          <div className="rounded-card border border-line bg-paper-grid p-3.5">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-sm font-medium text-ink">Уровень {stats.level}</span>
              <span className="font-mono text-xs text-ink-3">{formatNumber(stats.xp)} XP</span>
            </div>
            <ProgressBar
              value={progress.current}
              max={progress.needed}
              tone="violet"
              size="sm"
              label={`До уровня ${stats.level + 1}`}
              valueText={`${progress.current} из ${progress.needed} XP`}
            />
            <p className="mt-1.5 text-xs text-ink-3">
              До уровня {stats.level + 1} — {formatNumber(progress.needed - progress.current)} XP
            </p>
          </div>
        )}
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex h-10 items-center gap-3 rounded-control px-3 text-sm text-ink-3 hover:bg-sunken hover:text-ink"
          >
            <LogOut className="size-[18px]" aria-hidden />
            Выйти
          </button>
        )}
      </div>
    </aside>
  );
}
