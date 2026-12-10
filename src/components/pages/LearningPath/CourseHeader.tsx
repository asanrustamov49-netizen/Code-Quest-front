"use client";

import { AskCat } from "@/components/ui/AskCat";
import { ArrowRight, PartyPopper } from "lucide-react";
import Link from "@/components/ui/Link";
import { buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { CourseDetail, Progress } from "@/types/course";
import { useI18n } from "@/hooks/i18n/useI18n";


export function CourseHeader({ course }: { course: CourseDetail }) {
  const { t } = useI18n();
  const c = t.course;
  const lessonsXp = course.modules.reduce((sum, m) => sum + m.lessons.reduce((s, l) => s + l.xpReward, 0), 0);

  return (
    <Card variant="raised" padding="none" className="grid overflow-hidden">
      <div className="flex flex-col gap-6 p-5 sm:p-7">
        <div className="min-w-0 max-w-2xl">
          <p className="text-sm text-ink-3">{c.note(course.language === "javascript" ? "JavaScript" : course.language, c.level[course.level] ?? course.level)}</p>
          <h2 className="mt-1.5 text-2xl font-semibold text-ink sm:text-3xl">{course.title}</h2>
          {course.description && <p className="mt-2 text-ink-2">{course.description}</p>}
          <AskCat prompt={t.askCat.course} className="mt-4" />
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
            <span className="text-sm text-ink-2">
              {c.modules(course.modules.length)}
            </span>
            <span className="text-sm text-ink-2">
              {c.lessons(course.lessonsCount)}
            </span>
            <span className="text-sm text-ink-2">{c.lessonsXp(lessonsXp)}</span>
          </div>
        </div>
        <div className="w-full max-w-sm">
          <p className="text-4xl font-semibold tabular-nums text-ink">{course.progressPercent}%</p>
          <ProgressBar
            className="mt-2"
            value={course.completedLessons}
            max={course.lessonsCount}
            label={c.progressLabel(course.title)}
            valueText={t.dashboard.progress.of(course.completedLessons, course.lessonsCount)}
          />
          <p className="mt-1.5 text-sm text-ink-3">
            {t.dashboard.progress.done(course.completedLessons, course.lessonsCount)}
          </p>
        </div>
      </div>
    </Card>
  );
}

export function NextLessonCard({ course, progress }: { course: CourseDetail; progress: Progress }) {
  const { t } = useI18n();
  const c = t.course;
  if (progress.nextLessonId === null) {
    return (
      <Card variant="accent" padding="lg" className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-control bg-success-soft text-success">
          <PartyPopper className="size-5 animate-pop" aria-hidden />
        </span>
        <div>
          <p className="text-lg font-semibold text-ink">{c.done}</p>
          <p className="mt-1 text-ink-2">{c.doneText}</p>
        </div>
      </Card>
    );
  }

  const moduleIndex = course.modules.findIndex((m) => m.lessons.some((l) => l.id === progress.nextLessonId));
  const courseModule = course.modules[moduleIndex];
  const lesson = courseModule?.lessons.find((l) => l.id === progress.nextLessonId);
  const started = progress.lastLessonId === progress.nextLessonId;
  const fresh = progress.completedLessons.length === 0 && !started;

  return (
    <Card variant="accent" padding="md" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-primary">{c.eyebrow[fresh ? "fresh" : started ? "started" : "next"]}</p>
        <p className="mt-1 truncate text-lg font-semibold text-ink">
          {courseModule && (
            <span className="font-mono text-ink-3">
              {moduleIndex + 1}.{lesson?.position}{" "}
            </span>
          )}
          {lesson?.title ?? t.dashboard.continue.lesson}
        </p>
        {courseModule && <p className="text-sm text-ink-3">{c.inModule(courseModule.title)}</p>}
      </div>
      <Link href={`/lessons/${progress.nextLessonId}`} className={buttonClassName({ className: "shrink-0 self-start sm:self-auto" })}>
        {fresh ? c.startLesson : c.openLesson}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </Card>
  );
}
