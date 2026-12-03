import { Trophy } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { Achievement } from "@/types/gamification";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

export function AchievementsCard({ achievements }: { achievements: Achievement[] }) {
  const earned = achievements
    .filter((a) => a.earned)
    .sort((a, b) => (b.earnedAt ?? "").localeCompare(a.earnedAt ?? ""));
  const recent = earned.slice(0, 3);
  const nextGoal = achievements.find((a) => !a.earned);

  return (
    <Card variant="raised">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-ink">
          <Trophy className="size-4 text-warning" aria-hidden />
          Достижения
        </h3>
        <span className="font-mono text-sm tabular-nums text-ink-3">
          {earned.length}/{achievements.length}
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Каталог достижений">
        {achievements.map((a) => (
          <li
            key={a.code}
            title={`${a.title}${a.earned ? "" : " — ещё не получено"}`}
            className={cn(
              "grid size-9 place-items-center rounded-md border text-lg",
              a.earned ? "border-warning/40 bg-warning-soft" : "border-dashed border-line-strong opacity-50 grayscale",
            )}
          >
            <span aria-hidden>{a.icon}</span>
            <span className="sr-only">
              {a.title}: {a.earned ? "получено" : "не получено"}
            </span>
          </li>
        ))}
      </ul>

      {recent.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-3 border-t border-line pt-4" aria-label="Последние достижения">
          {recent.map((a) => (
            <li key={a.code} className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-md bg-warning-soft text-lg" aria-hidden>
                {a.icon}
              </span>
              <div className="min-w-0">
                <p className="font-medium text-ink">{a.title}</p>
                <p className="text-sm text-ink-3">{a.earnedAt ? formatDate(a.earnedAt, { day: "numeric", month: "long" }) : a.description}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 border-t border-line pt-4 text-sm text-ink-2">Пока нет полученных достижений — первое даётся за первый пройденный урок.</p>
      )}

      {nextGoal && (
        <div className="mt-4 rounded-control border border-dashed border-line-strong bg-paper-grid px-3 py-2.5">
          <p className="font-mono text-xs text-ink-3">{"// следующее"}</p>
          <p className="mt-0.5 text-sm text-ink">
            <span className="font-medium">{nextGoal.title}.</span> <span className="text-ink-2">{nextGoal.description}</span>
          </p>
        </div>
      )}
    </Card>
  );
}
