"use client";

import { formatDate } from "@/utils/format";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = { name: string; todayXp: number; dailyGoalXp: number; timeZone: string };

export function Greeting({ name, todayXp, dailyGoalXp, timeZone }: Props) {
  const { t, locale } = useI18n();
  const d = t.dashboard;
  const left = Math.max(0, dailyGoalXp - todayXp);
  const subline =
    left === 0
      ? d.goalDone(todayXp)
      : todayXp > 0
        ? d.goalProgress(todayXp, left)
        : d.goalStart(dailyGoalXp);

  let today: string;
  try {
    today = formatDate(locale, new Date().toISOString(), { weekday: "short", day: "numeric", month: "long", timeZone });
  } catch {
    today = formatDate(locale, new Date().toISOString(), { weekday: "short", day: "numeric", month: "long" });
  }

  return (
    <div className="relative overflow-hidden rounded-panel border border-line bg-surface bg-[image:var(--g-wash)] shadow-raise">
      <div className="relative flex items-center gap-4 p-5 sm:p-7">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="text-sm text-ink-3">{today}</p>
      <h2 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink [overflow-wrap:anywhere] sm:text-[2.25rem]">{d.hello(name)}</h2>
      <p className="text-ink-2">{subline}</p>
      </div>
      <CatMascot mood={left === 0 ? "cheer" : "idle"} size={88} className="shrink-0 sm:size-[112px]!" />
      </div>
    </div>
  );
}
