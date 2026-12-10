"use client";

import { AskCat } from "@/components/ui/AskCat";
import { BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CheckMark } from "@/components/ui/CheckMark";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Lesson } from "@/types/lesson";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

export type LessonPlace = { moduleNumber: number; moduleTitle: string; lessonNumber: string };

export function LessonHeader({ lesson, place }: { lesson: Lesson; place: LessonPlace | null }) {
  const { t } = useI18n();
  const l = t.lesson;
  const total = lesson.exercises.length;
  const solved = lesson.exercises.filter((e) => e.solved).length;
  const done = lesson.status === "completed";

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-ink-3">
          {place ? l.place(place.moduleNumber, place.lessonNumber) : l.lessonNote}
        </p>
        <h2 className="mt-1.5 text-2xl font-semibold text-balance text-ink sm:text-[2rem] sm:leading-tight">{lesson.title}</h2>
        {place && <p className="mt-1 text-ink-2">{l.inModule(place.moduleTitle)}</p>}
      </div>
      <AskCat prompt={t.askCat.lesson(lesson.title)} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2">
        {done && (
          <Badge tone="success">
            <CheckMark className="size-3.5" animated={false} />
            {l.lessonDone}
          </Badge>
        )}
        <span>{l.xpPerLesson(lesson.xpReward)}</span>
        {total > 0 && <span>{l.tasks(total)}</span>}
      </div>
      {total > 0 && (
        <ProgressBar
          className="max-w-md"
          size="sm"
          tone={done ? "success" : "primary"}
          value={solved}
          max={total}
          label={l.solvedTasks}
          showLabel
          valueText={l.of(solved, total)}
        />
      )}
    </header>
  );
}

/** План урока сбоку на широком экране: теория и задания со статусами. */
export function LessonOutline({ lesson }: { lesson: Lesson }) {
  const { t } = useI18n();
  const l = t.lesson;
  return (
    <nav aria-label={l.outline} className="sticky top-22 flex flex-col gap-1 rounded-card border border-line bg-surface p-3">
      <p className="px-2 pb-1 text-xs text-ink-3">{l.inThisLesson}</p>
      <a href="#theory" className="flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm text-ink-2 hover:bg-sunken hover:text-ink">
        <BookOpen className="size-4 text-ink-3" aria-hidden />
        {l.theory}
      </a>
      {lesson.exercises.map((e, i) => (
        <a
          key={e.id}
          href={`#exercise-${e.id}`}
          className="flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm text-ink-2 hover:bg-sunken hover:text-ink"
        >
          <span
            aria-hidden
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]",
              e.solved ? "border-success bg-success text-on-primary" : "border-line-strong text-ink-3",
            )}
          >
            {e.solved ? <CheckMark className="size-3" animated={false} /> : null}
          </span>
          <span className="min-w-0 flex-1 truncate">
            {i + 1}. {(l.types[e.type] ?? e.type).replace(/^./, (c) => c.toUpperCase())}
          </span>
          <span className="sr-only">{e.solved ? l.solvedMark : l.unsolvedMark}</span>
        </a>
      ))}
    </nav>
  );
}
