import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CheckMark } from "@/components/ui/CheckMark";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { CourseDetail, CourseModule, LessonStatus } from "@/types/course";
import { cn } from "@/utils/cn";

const SEGMENT: Record<LessonStatus, string> = {
  completed: "bg-success border-success",
  current: "bg-primary-soft border-primary",
  locked: "bg-sunken border-line",
};

const STATUS_LABEL: Record<LessonStatus, string> = { completed: "пройден", current: "открыт", locked: "закрыт" };

function moduleState(m: CourseModule): "done" | "active" | "locked" {
  if (m.lessons.length > 0 && m.lessons.every((l) => l.status === "completed")) return "done";
  if (m.lessons.some((l) => l.status !== "locked")) return "active";
  return "locked";
}

export function CourseProgressCard({ course }: { course: CourseDetail }) {
  return (
    <Card variant="raised" padding="lg">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-sm text-ink-3">{"// прогресс курса"}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{course.title}</h3>
        </div>
        <p className="text-3xl font-semibold tabular-nums text-ink">{course.progressPercent}%</p>
      </div>
      <ProgressBar
        className="mt-4"
        value={course.completedLessons}
        max={course.lessonsCount}
        label={`Пройдено уроков курса «${course.title}»`}
        valueText={`${course.completedLessons} из ${course.lessonsCount}`}
      />
      <p className="mt-1.5 text-sm text-ink-3">
        Пройдено уроков: {course.completedLessons} из {course.lessonsCount}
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
                    "grid size-8 shrink-0 place-items-center rounded-md border font-mono text-sm",
                    state === "done" && "border-success bg-success-soft text-success",
                    state === "active" && "border-primary bg-primary-soft text-primary",
                    state === "locked" && "border-line bg-sunken text-ink-3",
                  )}
                  aria-hidden
                >
                  {state === "done" ? <CheckMark className="size-4" animated={false} /> : state === "locked" ? <Lock className="size-3.5" /> : String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className={cn("truncate font-medium", state === "locked" ? "text-ink-3" : "text-ink")}>{m.title}</p>
                  <p className="text-sm text-ink-3">
                    Уроков: {done} из {m.lessons.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 pl-11 sm:pl-0">
                <ul className="flex gap-1" aria-label={`Уроки модуля «${m.title}»`}>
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
                <Badge tone={state === "done" ? "success" : state === "active" ? "primary" : "neutral"} className="w-[4.75rem] justify-center">
                  {state === "done" ? "пройден" : state === "active" ? "открыт" : "закрыт"}
                </Badge>
              </div>
            </li>
          );
        })}
      </ol>
      <Link
        href={`/courses/${course.id}`}
        className="mt-4 inline-flex items-center gap-1.5 rounded-control text-sm font-medium text-primary underline-offset-2 hover:underline"
      >
        Открыть карту курса
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </Card>
  );
}
