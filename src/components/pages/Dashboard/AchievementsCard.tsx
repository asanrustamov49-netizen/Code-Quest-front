"use client";

import { Trophy } from "lucide-react";
import Link from "@/components/ui/Link";
import { buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Achievement } from "@/types/gamification";
import { AchievementMedal } from "@/components/pages/Achievements/AchievementMedal";
import { formatDate } from "@/utils/format";
import { useI18n } from "@/hooks/i18n/useI18n";

export function AchievementsCard({ achievements }: { achievements: Achievement[] }) {
  const { t, locale } = useI18n();
  const d = t.dashboard.achievements;
  const earned = achievements
    .filter((a) => a.earned)
    .sort((a, b) => (b.earnedAt ?? "").localeCompare(a.earnedAt ?? ""));
  const recent = earned.slice(0, 3);
  const nextGoal = achievements.find((a) => !a.earned);

  return (
    <Card variant="raised">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-ink">
          <Trophy className="size-4 text-violet" aria-hidden />
          {d.title}
        </h3>
        <span className="font-mono text-sm tabular-nums text-ink-3">
          {earned.length}/{achievements.length}
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={d.catalog}>
        {achievements.map((a) => (
          <li
            key={a.code}
            title={`${a.title}${a.earned ? "" : d.notYet}`}
          >
            <AchievementMedal code={a.code} earned={a.earned} size="sm" />
            <span className="sr-only">
              {a.title}: {a.earned ? d.earned : d.notEarned}
            </span>
          </li>
        ))}
      </ul>

      {recent.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-3 border-t border-line pt-4" aria-label={d.recent}>
          {recent.map((a) => (
            <li key={a.code} className="flex items-start gap-3">
              <AchievementMedal code={a.code} earned size="sm" />
              <div className="min-w-0">
                <p className="font-medium text-ink">{a.title}</p>
                <p className="text-sm text-ink-3">{a.earnedAt ? formatDate(locale, a.earnedAt, { day: "numeric", month: "long" }) : a.description}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border-t border-line pt-4 text-sm text-ink-2">{d.empty}</p>
      )}

      {nextGoal && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="text-xs text-ink-3">{d.next}</p>
          <p className="mt-0.5 text-sm text-ink">
            <span className="font-medium">{nextGoal.title}.</span> <span className="text-ink-2">{nextGoal.description}</span>
          </p>
        </div>
      )}

      <Link href="/achievements" className={buttonClassName({ variant: "secondary", size: "sm", className: "mt-4 w-full" })}>
        {d.all}
      </Link>
    </Card>
  );
}
