import { formatDate } from "@/utils/format";

type Props = { name: string; todayXp: number; dailyGoalXp: number; timeZone: string };

export function Greeting({ name, todayXp, dailyGoalXp, timeZone }: Props) {
  const left = Math.max(0, dailyGoalXp - todayXp);
  const subline =
    left === 0
      ? `Дневная цель выполнена: +${todayXp} XP сегодня. Так держать.`
      : todayXp > 0
        ? `Сегодня уже +${todayXp} XP. До дневной цели — ${left} XP.`
        : `Дневная цель — ${dailyGoalXp} XP. Начните с урока ниже.`;

  let today: string;
  try {
    today = formatDate(new Date().toISOString(), { weekday: "short", day: "numeric", month: "long", timeZone });
  } catch {
    today = formatDate(new Date().toISOString(), { weekday: "short", day: "numeric", month: "long" });
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="font-mono text-sm text-ink-3">{`// ${today}`}</p>
      <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Привет, {name}</h2>
      <p className="text-ink-2">{subline}</p>
    </div>
  );
}
