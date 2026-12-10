"use client";

import { Lock, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { CatMascot, type CatMood } from "@/components/ui/CatMascot";
import { CheckMark } from "@/components/ui/CheckMark";
import Link from "@/components/ui/Link";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { CourseLesson } from "@/types/course";
import { cn } from "@/utils/cn";

/** Высота ряда дорожки (px) и горизонтальные позиции кругов (% ширины) — змейка. */
const ROW = 136;
const NODE_Y = 44;
const X = [50, 27, 50, 73];
const CAT_KEY = "codequest.catLesson";

const xAt = (i: number) => X[i % X.length];
const yAt = (i: number) => i * ROW + NODE_Y;

/** Кривая через центры кругов с `from` по `to` включительно (координаты viewBox: x в %, y в px). */
function road(from: number, to: number) {
  let d = `M ${xAt(from)} ${yAt(from)}`;
  for (let i = from + 1; i <= to; i++) d += ` C ${xAt(i - 1)} ${yAt(i - 1) + ROW / 2}, ${xAt(i)} ${yAt(i) - ROW / 2}, ${xAt(i)} ${yAt(i)}`;
  return d;
}

/** Кот садится сбоку от круга — со стороны, где больше места. */
const catX = (i: number) => (xAt(i) > 50 ? xAt(i) - 27 : xAt(i) < 50 ? xAt(i) + 27 : i % 8 < 4 ? 77 : 23);

type Props = {
  lessons: CourseLesson[];
  moduleIndex: number;
  nextLessonId: number | null;
  /** Урок, у которого сидит кот (следующий; если курс пройден — последний). */
  catLessonId: number | null;
  courseDone: boolean;
  fresh: boolean;
};

/**
 * Уроки модуля — извилистая дорожка с кругами. Статусы — только из backend (`lesson.status`).
 * Кот сидит у следующего урока; если с прошлого визита урок сменился внутри модуля — идёт к нему по дорожке.
 */
export function LessonPath({ lessons, moduleIndex, nextLessonId, catLessonId, courseDone, fresh }: Props) {
  const { t } = useI18n();
  const c = t.course;
  const catIndex = lessons.findIndex((l) => l.id === catLessonId);
  const lastDone = lessons.reduce((acc, l, i) => (l.status === "completed" ? i : acc), -1);
  const doneUntil = catIndex >= 0 && !courseDone ? catIndex : lastDone;
  const height = lessons.length * ROW;

  // Где кот сидел в прошлый визит: если урок с тех пор пройден — он стартует там и идёт к новому кругу.
  // Компонент монтируется только в браузере (после загрузки карты), поэтому localStorage читается сразу.
  const [from] = useState(() => {
    try {
      const i = lessons.findIndex((l) => String(l.id) === localStorage.getItem(CAT_KEY));
      return i >= 0 && i < catIndex ? i : -1;
    } catch {
      return -1;
    }
  });
  const [catPos, setCatPos] = useState(from >= 0 ? from : catIndex);
  const [walking, setWalking] = useState(from >= 0);
  const [mood, setMood] = useState<CatMood>(courseDone ? "cheer" : "idle");

  useEffect(() => {
    if (catIndex < 0) return;
    try {
      localStorage.setItem(CAT_KEY, String(lessons[catIndex].id));
    } catch {}
    const timers = [
      window.setTimeout(() => setCatPos(catIndex), 350),
      window.setTimeout(() => {
        setWalking((was) => {
          if (was) setMood("happy");
          return false;
        });
      }, 1350),
    ];
    return () => timers.forEach(clearTimeout);
  }, [catIndex, lessons]);

  const bubble = courseDone ? c.catDone : fresh ? c.catFresh : catIndex >= 0 ? c.catInvite(lessons[catIndex].title) : null;

  return (
    <div className="relative mx-auto w-full max-w-xl" style={{ height }}>
      <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
        <path d={road(0, lessons.length - 1)} fill="none" stroke="var(--c-primary-soft)" strokeWidth={22} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path
          d={road(0, lessons.length - 1)}
          fill="none"
          stroke="var(--c-line-strong)"
          strokeWidth={3}
          strokeDasharray="2 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {doneUntil > 0 && (
          <path d={road(0, doneUntil)} fill="none" stroke="var(--c-primary)" strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.85} />
        )}
      </svg>

      <ol className="contents">
        {lessons.map((lesson, i) => {
          const isNext = lesson.id === nextLessonId;
          const locked = lesson.status === "locked";
          const done = lesson.status === "completed";
          const node = (
            <>
              {isNext && (
                <span className="absolute -top-9 left-1/2 -translate-x-1/2 rounded-full bg-[image:var(--g-brand)] px-3 py-1 text-xs font-semibold whitespace-nowrap text-white shadow-[0_6px_14px_-6px_var(--c-primary)]">
                  {c.start}
                </span>
              )}
              {isNext && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-primary/25 [animation-duration:2.4s]" />}
              <span
                className={cn(
                  "relative grid size-16 place-items-center rounded-full border-4 transition-transform duration-200",
                  done && "border-primary-soft bg-primary text-on-primary shadow-[inset_0_-5px_0_rgb(0_0_0/0.18)]",
                  isNext && "border-primary-soft bg-[image:var(--g-brand)] text-white shadow-[0_10px_24px_-10px_var(--c-primary),inset_0_-5px_0_rgb(0_0_0/0.18)]",
                  !done && !isNext && !locked && "border-primary-soft bg-surface text-primary",
                  locked && "border-line bg-sunken text-ink-3",
                  !locked && "group-hover:scale-105 group-active:scale-95",
                )}
              >
                {done ? <CheckMark className="size-7" animated={false} /> : locked ? <Lock className="size-6" /> : <Play className="size-6 translate-x-0.5 fill-current" />}
              </span>
            </>
          );
          const label = `${moduleIndex + 1}.${lesson.position} ${lesson.title} — ${done ? t.status.completed : locked ? t.status.locked : c.lessonAvailable}`;
          return (
            <li key={lesson.id} className="absolute -translate-x-1/2" style={{ left: `${xAt(i)}%`, top: yAt(i) - 32 }}>
              <div className="flex w-40 flex-col items-center gap-2 text-center sm:w-48">
                {locked ? (
                  <span role="img" aria-label={label} className="relative">
                    {node}
                  </span>
                ) : (
                  <Link
                    href={`/lessons/${lesson.id}`}
                    aria-label={label}
                    aria-current={isNext ? "step" : undefined}
                    className="group relative rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                  >
                    {node}
                  </Link>
                )}
                <p aria-hidden className={cn("text-sm leading-tight", locked ? "text-ink-3" : "text-ink", isNext && "font-semibold")}>
                  <span className="font-mono text-xs text-ink-3">
                    {moduleIndex + 1}.{lesson.position}
                  </span>{" "}
                  {lesson.title}
                </p>
                <span aria-hidden className="font-mono text-xs text-violet">
                  +{lesson.xpReward} XP
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {catIndex >= 0 && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 transition-transform duration-1000 ease-in-out"
          style={{ transform: `translate(${catX(catPos)}%, ${yAt(catPos) - 50}px)` }}
        >
          <div className="relative w-16 -translate-x-1/2">
            <CatMascot full size={64} mood={mood} walking={walking} outfit={courseDone ? "cap" : "none"} label={c.catLabel} />
            {bubble && !walking && (
              <p className="animate-menu-in absolute top-full left-1/2 mt-1 hidden w-40 -translate-x-1/2 rounded-card rounded-t-[6px] border border-line bg-surface px-2.5 py-1.5 text-center text-xs leading-snug text-ink-2 shadow-raise sm:block">
                {bubble}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
