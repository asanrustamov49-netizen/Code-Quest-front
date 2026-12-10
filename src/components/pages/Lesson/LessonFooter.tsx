"use client";

import { ArrowRight, Lock, Map as MapIcon, PartyPopper } from "lucide-react";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckMark } from "@/components/ui/CheckMark";
import { useCompleteLesson } from "@/hooks/lessons/useCompleteLesson";
import type { CourseLesson } from "@/types/course";
import type { Lesson, LessonCompleteResult } from "@/types/lesson";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = {
  lesson: Lesson;
  next: (CourseLesson & { number: string }) | null;
  onCompleted: (result: LessonCompleteResult) => void;
};

/** Итог урока: что осталось решить, «Завершить» для урока-теории, переход к следующему уроку. */
export function LessonFooter({ lesson, next, onCompleted }: Props) {
  const { t } = useI18n();
  const l = t.lesson;
  const mapLink = (
    <Link href={`/courses/${lesson.courseId}`} className={buttonClassName({ variant: "secondary", size: "lg" })}>
      <MapIcon className="size-4" aria-hidden />
      {l.courseMap}
    </Link>
  );

  if (lesson.status === "completed") {
    return (
      <Card variant="accent" padding="lg" className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-success text-on-primary">
            <CheckMark className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold text-ink">{l.done}</p>
            <p className="mt-0.5 text-ink-2">
              {next
                ? next.status === "locked"
                  ? l.nextLocked(next.title)
                  : l.nextOpen(next.number, next.title)
                : l.lastLesson}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {next && next.status !== "locked" && (
            <Link href={`/lessons/${next.id}`} className={buttonClassName({ size: "lg" })}>
              {l.nextLesson}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
          {!next && (
            <span className="inline-flex items-center gap-2 text-ink-2">
              <PartyPopper className="size-5 text-violet" aria-hidden />
              {l.courseFinished}
            </span>
          )}
          {mapLink}
        </div>
      </Card>
    );
  }

  if (lesson.exercises.length === 0) return <CompleteTheory lesson={lesson} onCompleted={onCompleted} mapLink={mapLink} />;

  const left = lesson.exercises.filter((e) => !e.solved);

  return (
    <Card variant="plain" padding="lg" className="flex flex-col gap-4">
      <div>
        <p className="font-semibold text-ink">
          {l.tasksLeft(left.length, lesson.exercises.length)}
        </p>
        <p className="mt-1 text-ink-2">
          {l.countsWhen}
        </p>
      </div>
      {next?.status === "locked" && (
        <p className="flex items-center gap-2 text-sm text-ink-3">
          <Lock className="size-4 shrink-0" aria-hidden />
          {l.opensAfter(next.number, next.title)}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        {next && next.status !== "locked" && (
          <Link href={`/lessons/${next.id}`} className={buttonClassName({ size: "lg" })}>
            {l.nextLesson}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
        {mapLink}
      </div>
    </Card>
  );
}

function CompleteTheory({
  lesson,
  onCompleted,
  mapLink,
}: {
  lesson: Lesson;
  onCompleted: (result: LessonCompleteResult) => void;
  mapLink: ReactNode;
}) {
  const { t } = useI18n();
  const l = t.lesson;
  const { complete, status, error } = useCompleteLesson();
  return (
    <Card variant="accent" padding="lg" className="flex flex-col gap-4">
      <div>
        <p className="text-lg font-semibold text-ink">{l.theoryRead}</p>
        <p className="mt-1 text-ink-2">{l.theoryOnly(lesson.xpReward)}</p>
        {status === "error" && error && (
          <p role="alert" className="mt-2 text-danger">
            {error.message}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          state={status === "loading" ? "loading" : status === "error" ? "error" : "idle"}
          icon={<CheckMark className="size-4" animated={false} />}
          onClick={async () => {
            const result = await complete(lesson.id);
            if (result) onCompleted(result);
          }}
        >
          {l.complete}
        </Button>
        {mapLink}
      </div>
    </Card>
  );
}
