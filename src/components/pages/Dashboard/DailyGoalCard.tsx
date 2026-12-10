"use client";

import { Pencil, Target } from "lucide-react";
import { useId, type Ref } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckMark } from "@/components/ui/CheckMark";
import { useUpdateMe } from "@/hooks/auth/useUpdateMe";
import type { Me } from "@/types/auth";
import { cn } from "@/utils/cn";
import { StatCardHeader } from "./StatCards";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Варианты дневной цели (XP); их же предлагает профиль. */
export const DAILY_GOALS = [10, 20, 30, 50, 100];

type Props = {
  todayXp: number;
  goal: number;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onUpdated: (me: Me) => void;
  ref?: Ref<HTMLDivElement>;
};

export function DailyGoalCard({ todayXp, goal, editing, onEditingChange, onUpdated, ref }: Props) {
  const { t } = useI18n();
  const g = t.dashboard.goal;
  const labelId = useId();
  const { updateMe, status, error, reset } = useUpdateMe();
  const done = todayXp >= goal;
  const ratio = goal > 0 ? Math.min(1, todayXp / goal) : 0;
  const radius = 26;
  const length = 2 * Math.PI * radius;

  const choose = async (value: number) => {
    if (value === goal) {
      onEditingChange(false);
      return;
    }
    const me = await updateMe({ dailyGoalXp: value });
    if (me) {
      onUpdated(me);
      onEditingChange(false);
      reset();
    }
  };

  return (
    <div ref={ref} className="flex scroll-mt-24 flex-col">
    <Card variant="raised" className="flex flex-1 flex-col">
      <StatCardHeader
        icon={<Target />}
        tone="sky"
        label={g.label}
        aside={
          !editing && (
            <button
              type="button"
              onClick={() => onEditingChange(true)}
              aria-label={g.edit}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-sm text-ink-3 hover:bg-sunken hover:text-ink"
            >
              <Pencil className="size-3.5" aria-hidden />
              <span className="hidden xl:inline">{t.actions.change}</span>
            </button>
          )
        }
      />

      {editing ? (
        <div className="mt-3 flex flex-1 flex-col">
          <p id={labelId} className="text-sm text-ink-2">
            {g.question}
          </p>
          <div role="group" aria-labelledby={labelId} className="mt-2.5 grid grid-cols-5 gap-1.5">
            {DAILY_GOALS.map((value) => (
              <button
                key={value}
                type="button"
                disabled={status === "loading"}
                aria-pressed={value === goal}
                onClick={() => choose(value)}
                className={cn(
                  "h-9 rounded-control border font-mono text-sm tabular-nums transition-colors disabled:opacity-60",
                  value === goal ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                )}
              >
                {value}
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error.message}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between gap-2 pt-3">
            <span className="text-xs text-ink-3">{status === "loading" ? t.actions.saving : g.perDay}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                reset();
                onEditingChange(false);
              }}
            >
              {t.actions.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-1 items-center gap-4">
          <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90" aria-hidden>
            <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="7" className="stroke-sunken" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={length}
              strokeDashoffset={length * (1 - ratio)}
              className={cn("transition-[stroke-dashoffset] duration-700", done ? "stroke-success" : "stroke-sky")}
            />
          </svg>
          <div className="min-w-0">
            <p
              className="text-2xl font-semibold tabular-nums text-ink"
              role="status"
              aria-label={g.today(todayXp, goal)}
            >
              {todayXp}
              <span className="text-base font-normal text-ink-3"> / {goal} XP</span>
            </p>
            {done ? (
              <p className="mt-1 flex items-center gap-1 text-sm font-medium text-success">
                <CheckMark className="size-4" />
                {g.done}
              </p>
            ) : (
              <p className="mt-1 text-sm text-ink-2">{g.left(goal - todayXp)}</p>
            )}
          </div>
        </div>
      )}
    </Card>
    </div>
  );
}
