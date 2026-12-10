"use client";

import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

/** Задержка первой подсказки: при быстром проходе мышью по сетке она не мелькает. */
const TIP_DELAY = 180;
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { ActivityControl } from "@/hooks/gamification/useActivity";
import { cn } from "@/utils/cn";
import type { Activity } from "@/types/gamification";
import { formatDate, formatNumber } from "@/utils/format";

type Level = 0 | 1 | 2 | 3 | 4;
type Day = {
  date: string;
  xp: number;
  level: Level;
  week: number;
  weekday: number;
  future: boolean;
};

/** Сдвиг даты `YYYY-MM-DD` на `n` дней — в UTC, чтобы пояс устройства не сдвигал день. */
function shift(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 — понедельник … 6 — воскресенье. */
function weekdayOf(date: string): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/**
 * Пороги оттенков — по своим же активным дням (как в GitHub): квартили XP за период.
 * Самый насыщенный цвет — лучшие дни ученика, а не дневная цель.
 */
function thresholds(days: Activity["days"]): [number, number, number] {
  const xp = days
    .map((d) => d.xp)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (xp.length === 0) return [0, 0, 0];
  const at = (q: number) =>
    xp[Math.min(xp.length - 1, Math.floor(q * (xp.length - 1)))]!;
  return [at(0.25), at(0.5), at(0.75)];
}

function levelFor(xp: number, [q1, q2, q3]: [number, number, number]): Level {
  if (xp <= 0) return 0;
  if (xp > q3) return 4;
  if (xp > q2) return 3;
  if (xp > q1) return 2;
  return 1;
}

/** Недели-столбцы от понедельника перед `from` до `to`; дни до `from` не рисуются, после `today` — бледные. */
function buildGrid({ today, from, to, days }: Activity) {
  const limits = thresholds(days);
  const xpByDate = new Map(days.map((d) => [d.date, d.xp]));
  const start = shift(from, -weekdayOf(from));
  const cells: Day[] = [];
  const months: { week: number; month: number }[] = [];
  let week = 0;
  for (let date = start; date <= to; date = shift(date, 1)) {
    const weekday = weekdayOf(date);
    if (weekday === 0 && date !== start) week += 1;
    if (weekday === 0) {
      // подпись месяца — над первой неделей, которая начинается в новом месяце
      const month = Number(date.slice(5, 7)) - 1;
      if (months.at(-1)?.month !== month) months.push({ week, month });
    }
    if (date < from) continue;
    const xp = xpByDate.get(date) ?? 0;
    cells.push({
      date,
      xp,
      level: levelFor(xp, limits),
      week,
      weekday,
      future: date > today,
    });
  }
  // первая подпись налезает на вторую, если между ними меньше трёх недель
  if (months.length > 1 && months[1]!.week - months[0]!.week < 3)
    months.shift();
  return { cells, months, weeks: week + 1 };
}

const LEVELS: Level[] = [0, 1, 2, 3, 4];

/**
 * Календарь активности: XP по дням за год, как календарь вкладов GitHub. Цвет — от `--c-primary`,
 * поэтому меняется вместе с палитрой сайта. Одна подсказка на всю сетку, без 365 tab-стопов:
 * для скринридера — сводка в aria-label.
 */
export function ActivityCalendar({
  state,
  goal,
}: {
  state: ActivityControl;
  goal: number;
}) {
  const { t } = useI18n();
  const a = t.dashboard.activity;

  return (
    <Card
      variant="raised"
      padding="none"
      className="p-5 sm:p-6"
      aria-busy={state.status === "loading" || undefined}
    >
      <h2 className="text-lg font-semibold text-ink">{a.title}</h2>
      {state.status === "loading" && (
        <div className="mt-4 h-[132px] rounded-control bg-sunken" />
      )}
      {state.status === "error" && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm text-ink-3">{a.loadError}</p>
          <Button
            size="sm"
            variant="secondary"
            icon={<RotateCw className="size-4" />}
            onClick={state.retry}
          >
            {t.actions.retry}
          </Button>
        </div>
      )}
      {state.status === "ready" && (
        <Grid activity={state.data} goal={goal} control={state} />
      )}
    </Card>
  );
}

function Grid({
  activity,
  goal,
  control,
}: {
  activity: Activity;
  goal: number;
  control: ActivityControl;
}) {
  const { t, locale } = useI18n();
  const a = t.dashboard.activity;
  const { cells, months, weeks } = buildGrid(activity);
  const total = activity.days.reduce((sum, d) => sum + d.xp, 0);
  const year = activity.year;
  const summary = activity.days.length
    ? year === null
      ? a.summary(formatNumber(locale, total), activity.days.length)
      : a.summaryYear(formatNumber(locale, total), activity.days.length, year)
    : year === null
      ? a.empty
      : a.emptyYear(year);
  const periods: (number | null)[] = [null, ...activity.years];

  const scroller = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(
    null,
  );

  const timer = useRef<number | undefined>(undefined);

  // на телефоне сетка шире экрана — сразу показываем сегодняшнюю неделю (в прошлом году — начало)
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const today = el.querySelector<HTMLElement>("[data-today]");
    el.scrollLeft = today ? today.offsetLeft - el.clientWidth + 40 : 0;
  }, [activity]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const showTip = (e: PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
    window.clearTimeout(timer.current);
    if (!el) return setTip(null);
    const xp = Number(el.dataset.xp);
    const date = formatDate(locale, `${el.dataset.date}T00:00:00Z`, {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: activity.year === null ? undefined : "numeric",
      timeZone: "UTC",
    });
    const text =
      el.dataset.future !== undefined
        ? `${a.future} — ${date}`
        : a.day(formatNumber(locale, xp), date) +
          (xp > 0 && xp >= goal ? `, ${a.goalMet}` : "");
    const r = el.getBoundingClientRect();
    const next = { text, x: r.left + r.width / 2, y: r.top };
    // первая подсказка — с небольшой задержкой; дальше по соседним дням — сразу
    if (tip) setTip(next);
    else timer.current = window.setTimeout(() => setTip(next), TIP_DELAY);
  };
  const hideTip = () => {
    window.clearTimeout(timer.current);
    setTip(null);
  };

  return (
    <>
      <p aria-live="polite" className="mt-1 text-sm text-ink-3">
        {summary}
      </p>
      {/* раскладка — по ширине карточки, а не экрана: в узкой карточке профиля годы строкой сверху */}
      <div className="@container mt-4">
        <div className="flex flex-col gap-3 @4xl:flex-row-reverse @4xl:items-start @4xl:gap-5">
          {/* переключатель периода — как годы справа от календаря GitHub; в узкой карточке — строкой сверху */}
          <div
            role="group"
            aria-label={a.period}
            className="heat-scroll -mx-1 flex shrink-0 gap-1 overflow-x-auto px-1 @4xl:mx-0 @4xl:w-32 @4xl:flex-col @4xl:overflow-visible @4xl:px-0"
          >
            {periods.map((p) => {
              const on = p === control.year;
              return (
                <button
                  key={p ?? "last"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => control.selectYear(p)}
                  className={cn(
                    "h-8 shrink-0 rounded-control px-3 text-left text-sm whitespace-nowrap tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    on
                      ? "bg-primary text-on-primary"
                      : "text-ink-2 hover:bg-sunken hover:text-ink",
                  )}
                >
                  {p ?? a.lastYear}
                </button>
              );
            })}
          </div>

          <div
            ref={scroller}
            onScroll={hideTip}
            aria-busy={control.switching || undefined}
            className={cn(
              "heat-scroll min-w-0 flex-1 overflow-x-auto transition-opacity duration-200",
              control.switching && "opacity-50",
            )}
          >
            <div
              role="img"
              aria-label={`${a.title}: ${summary}`}
              onPointerOver={showTip}
              onPointerLeave={hideTip}
              className="heat-grid"
              style={{
                gridTemplateColumns: `auto repeat(${weeks}, minmax(var(--heat-col), 1fr))`,
              }}
            >
              {months.map(({ week, month }) => (
                <span
                  key={`m${week}`}
                  aria-hidden
                  className="heat-label heat-month self-end"
                  style={{ gridColumn: `${week + 2} / span 4`, gridRow: 1 }}
                >
                  {a.months[month]}
                </span>
              ))}
              <span
                aria-hidden
                className="heat-day"
                style={{ gridColumn: 1, gridRow: 1 }}
              />
              {/* фон у всех семи строк: прокрученные ячейки не просвечивают под подписями */}
              {a.weekdays.map((name, i) => (
                <span
                  key={`d${i}`}
                  aria-hidden
                  className="heat-label heat-day leading-none"
                  style={{ gridColumn: 1, gridRow: i + 2 }}
                >
                  {name}
                </span>
              ))}
              {cells.map((c) => (
                <span
                  key={c.date}
                  data-date={c.date}
                  data-xp={c.xp}
                  data-level={c.level}
                  data-future={c.future || undefined}
                  data-today={c.date === activity.today || undefined}
                  className="heat-cell"
                  style={{ gridColumn: c.week + 2, gridRow: c.weekday + 2 }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="mt-3 flex items-center justify-end gap-1.5 text-xs text-ink-3"
        aria-hidden
      >
        <span className="mr-1">{a.less}</span>
        {LEVELS.map((level) => (
          <span
            key={level}
            data-level={level}
            className="heat-cell size-[11px]"
          />
        ))}
        <span className="ml-1">{a.more}</span>
      </div>

      <div
        role="tooltip"
        aria-hidden
        className="heat-tip pointer-events-none fixed z-[60] rounded-control bg-ink px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-paper tabular-nums shadow-[0_8px_24px_-8px_var(--c-shadow)]"
        data-show={tip ? "true" : "false"}
        style={{ left: tip?.x ?? 0, top: tip?.y ?? 0 }}
      >
        {tip?.text}
      </div>
    </>
  );
}
