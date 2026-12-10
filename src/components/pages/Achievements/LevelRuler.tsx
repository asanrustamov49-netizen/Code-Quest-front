"use client";

import type { GameStats } from "@/types/gamification";
import { formatNumber } from "@/utils/format";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Порог уровня по правилу backend: уровень L начинается с 50·(L−1)² XP (docs/API.md, «Геймификация»). */
const threshold = (level: number) => 50 * (level - 1) ** 2;

/**
 * Линейка опыта: отрезок от прошлого уровня до уровня через один, деления — пороги уровней,
 * заливка — набранный XP. Масштаб линейный по XP, поэтому видно, что уровни дорожают.
 */
export function LevelRuler({ stats }: { stats: GameStats }) {
  const { t, locale } = useI18n();
  const first = Math.max(1, stats.level - 1);
  const levels = Array.from({ length: stats.level + 2 - first + 1 }, (_, i) => first + i);
  const from = threshold(first);
  const to = threshold(levels[levels.length - 1]!);
  const at = (xp: number) => ((Math.min(Math.max(xp, from), to) - from) / (to - from)) * 100;
  const filled = at(stats.xp);

  return (
    <div>
      <p className="sr-only">
        {t.achievements.ruler(stats.level, stats.xp, stats.level + 1, stats.xpToNextLevel)}
      </p>
      <div aria-hidden className="relative px-1 pt-9 pb-12">
        <div
          className="absolute top-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-violet px-2 py-0.5 font-mono text-xs font-medium text-on-primary"
          style={{ left: `clamp(2.5rem, ${filled}%, calc(100% - 2.5rem))` }}
        >
          {formatNumber(locale, stats.xp)} XP
        </div>
        <div className="relative h-4 overflow-hidden rounded-sm border border-line-strong bg-[repeating-linear-gradient(90deg,var(--c-line)_0_1px,transparent_1px_12px)]">
          <div className="h-full bg-violet transition-[width] duration-700 ease-out" style={{ width: `${filled}%` }} />
        </div>
        {levels.map((level) => {
          const reached = stats.level >= level;
          return (
            <div key={level} className="absolute top-9 flex -translate-x-1/2 flex-col items-center whitespace-nowrap" style={{ left: `${at(threshold(level))}%` }}>
              <span className={`h-7 w-0.5 ${reached ? "bg-violet" : "bg-line-strong"}`} />
              <span className={`mt-1 text-sm font-semibold ${level === stats.level ? "text-violet" : reached ? "text-ink" : "text-ink-3"}`}>
                {t.achievements.lvl(level)}
              </span>
              <span className="font-mono text-[11px] text-ink-3">{formatNumber(locale, threshold(level))}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
