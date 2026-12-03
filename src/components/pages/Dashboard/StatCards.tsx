import { Flame, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { GameStats } from "@/types/gamification";
import { formatNumber, levelProgress, plural, todayIn } from "@/utils/format";

const DAYS: [string, string, string] = ["день", "дня", "дней"];

export function StatCardHeader({ icon, tone, label, aside }: { icon: ReactNode; tone: string; label: string; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-sm text-ink-2">
        <span className={`grid size-7 place-items-center rounded-md [&>svg]:size-4 ${tone}`} aria-hidden>
          {icon}
        </span>
        {label}
      </span>
      {aside}
    </div>
  );
}

export function LevelCard({ stats }: { stats: GameStats }) {
  const progress = levelProgress(stats.xp, stats.level);
  return (
    <Card variant="raised" className="flex flex-col">
      <StatCardHeader icon={<Zap />} tone="bg-violet-soft text-violet" label="Уровень и опыт" />
      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums text-ink">{stats.level}</span>
        <span className="text-ink-2">уровень</span>
      </p>
      <p className="mt-0.5 font-mono text-sm text-ink-3">{formatNumber(stats.xp)} XP всего</p>
      <ProgressBar
        className="mt-auto pt-4"
        value={progress.current}
        max={progress.needed}
        tone="violet"
        size="sm"
        label={`Прогресс до уровня ${stats.level + 1}`}
        valueText={`${progress.current} из ${progress.needed} XP`}
      />
      <p className="mt-1.5 text-sm text-ink-3">
        До уровня {stats.level + 1} — {formatNumber(stats.xpToNextLevel)} XP
      </p>
    </Card>
  );
}

export function StreakCard({ stats, lastActiveDate, timeZone }: { stats: GameStats; lastActiveDate: string | null; timeZone: string }) {
  const activeToday = lastActiveDate !== null && lastActiveDate === todayIn(timeZone);
  const hint =
    stats.streakCurrent === 0
      ? "Решите задание или завершите урок — начнётся новая серия."
      : activeToday
        ? "Сегодня уже засчитан. Возвращайтесь завтра."
        : "Сегодня ещё не засчитан — решите задание, чтобы не прервать серию.";

  return (
    <Card variant="raised" className="flex flex-col">
      <StatCardHeader icon={<Flame />} tone="bg-warning-soft text-warning" label="Серия" />
      <p className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums text-ink">{stats.streakCurrent}</span>
        <span className="text-ink-2">{plural(stats.streakCurrent, DAYS)} подряд</span>
      </p>
      <p className="mt-0.5 font-mono text-sm text-ink-3">
        рекорд: {stats.streakBest} {plural(stats.streakBest, DAYS)}
      </p>
      <p className="mt-auto pt-4 text-sm text-ink-2">{hint}</p>
    </Card>
  );
}
