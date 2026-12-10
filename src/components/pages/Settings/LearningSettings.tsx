"use client";

import { CircleAlert } from "lucide-react";
import { useId, useState } from "react";
import { DAILY_GOALS } from "@/components/pages/Dashboard/DailyGoalCard";
import { Button } from "@/components/ui/Button";
import { useUpdateMe } from "@/hooks/auth/useUpdateMe";
import type { Me, Profile } from "@/types/auth";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = { profile: Profile; onUpdated: (me: Me) => void };

/** Дневная цель и часовой пояс (по нему backend считает серию и XP за день). */
export function LearningSettings({ profile, onUpdated }: Props) {
  const { t } = useI18n();
  const pf = t.profile;
  const goalLabel = useId();
  const goal = useUpdateMe();
  const zone = useUpdateMe();
  const [pendingGoal, setPendingGoal] = useState<number | null>(null);
  const goals = DAILY_GOALS.includes(profile.dailyGoalXp) ? DAILY_GOALS : [...DAILY_GOALS, profile.dailyGoalXp].sort((a, b) => a - b);
  const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const chooseGoal = async (value: number) => {
    if (value === profile.dailyGoalXp || goal.status === "loading") return;
    setPendingGoal(value);
    const me = await goal.updateMe({ dailyGoalXp: value });
    setPendingGoal(null);
    if (me) onUpdated(me);
  };

  const applyDeviceZone = async () => {
    const me = await zone.updateMe({ timezone: deviceZone });
    if (me) onUpdated(me);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <p id={goalLabel} className="text-sm font-medium text-ink">
            {pf.goal}
          </p>
          <span className="text-xs text-ink-3" aria-live="polite">
            {goal.status === "loading" ? t.actions.saving : ""}
          </span>
        </div>
        <div role="group" aria-labelledby={goalLabel} className="mt-2 flex flex-wrap gap-1.5">
          {goals.map((value) => (
            <button
              key={value}
              type="button"
              disabled={goal.status === "loading"}
              aria-pressed={value === profile.dailyGoalXp}
              onClick={() => chooseGoal(value)}
              className={cn(
                "h-9 min-w-14 rounded-control border px-3 font-mono text-sm tabular-nums transition-colors disabled:cursor-wait",
                value === profile.dailyGoalXp ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                pendingGoal === value && "animate-pulse",
              )}
            >
              {value}
            </button>
          ))}
        </div>
        {goal.status === "error" && goal.error ? (
          <p role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {goal.error.message}
          </p>
        ) : (
          <p className="mt-2 text-sm text-ink-3">{pf.goalNote}</p>
        )}
      </div>

      <div className="border-t border-line pt-5">
        <p className="text-sm font-medium text-ink">{pf.timezone}</p>
        <p className="mt-1 font-mono text-ink">{profile.timezone}</p>
        <p className="mt-1 text-sm text-ink-3">{pf.timezoneNote}</p>
        {deviceZone && deviceZone !== profile.timezone && (
          <div className="mt-3 flex flex-col items-start gap-2">
            <Button variant="secondary" size="sm" state={zone.status} onClick={applyDeviceZone}>
              {pf.deviceZone(deviceZone)}
            </Button>
            {zone.status === "error" && zone.error && (
              <p role="alert" className="text-sm text-danger">
                {zone.error.message}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
