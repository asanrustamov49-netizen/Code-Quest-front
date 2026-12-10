"use client";

import { Lock } from "lucide-react";
import type { Achievement } from "@/types/gamification";
import { cn } from "@/utils/cn";
import { AchievementMedal } from "./AchievementMedal";
import { formatDate } from "@/utils/format";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Каталог в порядке backend: полученные — с датой, остальные — пунктиром, с условием получения. */
export function AchievementList({ achievements }: { achievements: Achievement[] }) {
  const { t, locale } = useI18n();
  const a0 = t.achievements;
  if (achievements.length === 0) {
    return <p className="text-ink-2">{a0.empty}</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {achievements.map((a) => (
        <li
          key={a.code}
          className={cn(
            "flex items-center gap-4 rounded-card p-4",
            a.earned ? "border border-line bg-surface shadow-raise" : "border border-dashed border-line-strong bg-surface/50",
          )}
        >
          <AchievementMedal code={a.code} earned={a.earned} />
          <div className="min-w-0">
            <p className={cn("font-semibold leading-snug", a.earned ? "text-ink" : "text-ink-2")}>{a.title}</p>
            <p className="mt-0.5 text-sm text-ink-2">{a.description}</p>
            {a.earned ? (
              <p className="mt-2 text-sm font-medium text-success">
                {a.earnedAt ? a0.earnedOn(formatDate(locale, a.earnedAt, { day: "numeric", month: "long" })) : a0.earned}
              </p>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-3">
                <Lock className="size-3.5" aria-hidden />
                {a0.notEarned}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
