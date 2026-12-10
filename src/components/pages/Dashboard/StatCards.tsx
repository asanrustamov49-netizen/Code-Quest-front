"use client";

import { Flame, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { GameStats } from "@/types/gamification";
import { formatNumber, levelProgress, todayIn } from "@/utils/format";
import { useI18n } from "@/hooks/i18n/useI18n";


/** Цветная плашка с иконкой — как у показателей в кабинетах SaaS; tone — пара «мягкий фон + цвет». */
const TONES = {
  violet: "tile-violet shadow-[0_8px_18px_-8px_var(--c-violet)]",
  warning: "bg-warning text-on-brand shadow-[0_8px_18px_-8px_var(--c-warning)]",
  sky: "bg-sky text-on-brand shadow-[0_8px_18px_-8px_var(--c-sky)]",
} as const;

export function StatCardHeader({ icon, tone, label, aside }: { icon: ReactNode; tone: keyof typeof TONES; label: string; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-3 text-[15px] font-medium text-ink-2">
        <span className={`grid size-11 place-items-center rounded-[14px] [&>svg]:size-5 ${TONES[tone]}`} aria-hidden>
          {icon}
        </span>
        {label}
      </span>
      {aside}
    </div>
  );
}

export function LevelCard({ stats }: { stats: GameStats }) {
  const { t, locale } = useI18n();
  const s = t.dashboard.stats;
  const progress = levelProgress(stats.xp, stats.level);
  return (
    <Card variant="raised" className="flex flex-col">
      <StatCardHeader icon={<Zap />} tone="violet" label={s.level} />
      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-[2rem] leading-none font-semibold tracking-tight tabular-nums text-ink">{stats.level}</span>
        <span className="text-ink-2">{s.levelWord}</span>
      </p>
      <p className="mt-0.5 font-mono text-sm text-ink-3">{s.totalXp(formatNumber(locale, stats.xp))}</p>
      <ProgressBar
        className="mt-auto pt-4"
        value={progress.current}
        max={progress.needed}
        tone="violet"
        size="sm"
        label={s.toLevel(stats.level + 1)}
        valueText={t.shell.xpOf(progress.current, progress.needed)}
      />
      <p className="mt-1.5 text-sm text-ink-3">
        {t.shell.toLevelLeft(stats.level + 1, formatNumber(locale, stats.xpToNextLevel))}
      </p>
    </Card>
  );
}

export function StreakCard({ stats, lastActiveDate, timeZone }: { stats: GameStats; lastActiveDate: string | null; timeZone: string }) {
  const { t } = useI18n();
  const s = t.dashboard.stats;
  const activeToday = lastActiveDate !== null && lastActiveDate === todayIn(timeZone);
  const hint =
    stats.streakCurrent === 0
      ? s.streakNone
      : activeToday
        ? s.streakToday
        : s.streakPending;

  return (
    <Card variant="raised" className="flex flex-col">
      <StatCardHeader icon={<Flame />} tone="warning" label={s.streak} />
      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-[2rem] leading-none font-semibold tracking-tight tabular-nums text-ink">{stats.streakCurrent}</span>
        <span className="text-ink-2">{s.days(stats.streakCurrent)}</span>
      </p>
      <p className="mt-0.5 font-mono text-sm text-ink-3">
        {s.best(stats.streakBest)}
      </p>
      <p className="mt-auto pt-4 text-sm text-ink-2">{hint}</p>
    </Card>
  );
}
