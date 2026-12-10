"use client";

import { ArrowRight, PartyPopper } from "lucide-react";
import Link from "@/components/ui/Link";
import { buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { CourseDetail, Progress } from "@/types/course";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = { course: CourseDetail | null; progress: Progress | null };

/** Следующий шаг по `GET /progress`: nextLessonId — первый открытый непройденный урок. */
export function ContinueCard({ course, progress }: Props) {
  const { t } = useI18n();
  const c = t.dashboard.continue;
  if (!course || !progress) {
    return (
      <Card variant="raised" padding="lg">
        <p className="text-lg font-semibold text-ink">{c.noCourses}</p>
        <p className="mt-1.5 text-ink-2">{c.noCoursesText}</p>
      </Card>
    );
  }

  if (progress.nextLessonId === null) {
    return (
      <Card variant="accent" padding="lg">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-success-soft text-success">
            <PartyPopper className="size-5 animate-pop" aria-hidden />
          </span>
          <div>
            <p className="text-lg font-semibold text-ink">{c.courseDone(course.title)}</p>
            <p className="mt-1.5 text-ink-2">{c.courseDoneText(course.lessonsCount)}</p>
          </div>
        </div>
      </Card>
    );
  }

  const moduleIndex = course.modules.findIndex((m) => m.lessons.some((l) => l.id === progress.nextLessonId));
  const courseModule = course.modules[moduleIndex];
  const lesson = courseModule?.lessons.find((l) => l.id === progress.nextLessonId);
  const started = progress.lastLessonId === progress.nextLessonId;
  const fresh = progress.completedLessons.length === 0 && !started;
  const eyebrow = c.eyebrow[fresh ? "fresh" : started ? "started" : "next"];

  return (
    <Card padding="none" className="grid overflow-hidden border-0 bg-brand! bg-[image:var(--g-brand)] text-on-brand shadow-raise">
      <div className="min-w-0 p-5 sm:p-7">
      <p className="inline-flex rounded-full bg-on-brand/15 px-3 py-1 text-sm font-medium">{eyebrow}</p>
      <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {courseModule && (
            <p className="text-sm text-on-brand/80">
              {c.module(moduleIndex + 1, courseModule.title)}
            </p>
          )}
          <p className="mt-1 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{lesson?.title ?? c.lesson}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-on-brand/85">
            {lesson && <span>{c.xpPerLesson(lesson.xpReward)}</span>}
            <span>{course.title}</span>
          </p>
        </div>
        <Link
          href={`/lessons/${progress.nextLessonId}`}
          className={buttonClassName({ size: "lg", className: "shrink-0 self-start bg-on-brand! text-brand! shadow-none! hover:bg-on-brand/90! sm:self-auto" })}
        >
          {fresh ? t.actions.start : t.actions.continue}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      </div>
    </Card>
  );
}
