"use client";

import { ArrowRight, GraduationCap, Lock } from "lucide-react";
import Link from "@/components/ui/Link";
import { Card } from "@/components/ui/Card";
import { Cover } from "@/components/ui/Art";
import { CheckMark } from "@/components/ui/CheckMark";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { CourseDetail, CourseModule, LessonStatus } from "@/types/course";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

const SEGMENT: Record<LessonStatus, string> = {
  completed: "bg-success border-success",
  current: "bg-primary-soft border-primary",
  locked: "bg-sunken border-line",
};


function moduleState(m: CourseModule): "done" | "active" | "locked" {
  if (m.lessons.length > 0 && m.lessons.every((l) => l.status === "completed")) return "done";
  if (m.lessons.some((l) => l.status !== "locked")) return "active";
  return "locked";
}

export function CourseProgressCard({ course }: { course: CourseDetail }) {
  const { t } = useI18n();
  const p = t.dashboard.progress;
  const STATUS_LABEL: Record<LessonStatus, string> = { completed: t.status.completed, current: t.status.open, locked: t.status.locked };
  return (
    <Card variant="raised" padding="none" className="overflow-hidden">
      <div className="h-28 border-b border-line sm:h-32">
        <Cover icon={<GraduationCap />} banner steps={Math.max(course.modules.length, 2)} progress={course.lessonsCount ? course.completedLessons / course.lessonsCount : 0} />
      </div>
      <div className="p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-ink-3">{p.note}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{course.title}</h3>
        </div>
        <p className="text-3xl font-semibold tabular-nums text-ink">{course.progressPercent}%</p>
      </div>
      <ProgressBar
        className="mt-4"
        value={course.completedLessons}
        max={course.lessonsCount}
        label={p.label(course.title)}
        valueText={p.of(course.completedLessons, course.lessonsCount)}
      />
      <p className="mt-1.5 text-sm text-ink-3">
        {p.done(course.completedLessons, course.lessonsCount)}
      </p>

      <ol className="mt-6 flex flex-col divide-y divide-line border-y border-line">
        {course.modules.map((m, index) => {
          const state = moduleState(m);
          const done = m.lessons.filter((l) => l.status === "completed").length;
          return (
            <li key={m.id} className="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center font-mono text-sm",
                    state === "done" && "text-success",
                    state === "active" && "text-primary",
                    state === "locked" && "text-ink-3",
                  )}
                  aria-hidden
                >
                  {state === "done" ? <CheckMark className="size-4" animated={false} /> : state === "locked" ? <Lock className="size-3.5" /> : String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className={cn("truncate font-medium", state === "locked" ? "text-ink-3" : "text-ink")}>{m.title}</p>
                  <p className="text-sm text-ink-3">
                    {p.moduleLessons(done, m.lessons.length)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 pl-11 sm:pl-0">
                <ul className="flex gap-1" aria-label={p.moduleLabel(m.title)}>
                  {m.lessons.map((l) => (
                    <li
                      key={l.id}
                      title={`${l.title} — ${STATUS_LABEL[l.status]}`}
                      className={cn("h-2.5 w-6 rounded-sm border", SEGMENT[l.status])}
                    >
                      <span className="sr-only">
                        {l.title} — {STATUS_LABEL[l.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
      <Link
        href={`/courses/${course.id}`}
        className="mt-4 inline-flex items-center gap-1.5 rounded-control text-sm font-medium text-primary underline-offset-2 hover:underline"
      >
        {p.openMap}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      </div>
    </Card>
  );
}
