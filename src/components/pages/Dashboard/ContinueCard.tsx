import { ArrowRight, BookOpen, PartyPopper } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { CourseDetail, Progress } from "@/types/course";

type Props = { course: CourseDetail | null; progress: Progress | null };

/** Следующий шаг по `GET /progress`: nextLessonId — первый открытый непройденный урок. */
export function ContinueCard({ course, progress }: Props) {
  if (!course || !progress) {
    return (
      <Card variant="raised" padding="lg">
        <p className="text-lg font-semibold text-ink">Курсы ещё не опубликованы</p>
        <p className="mt-1.5 text-ink-2">Когда появится первый курс, здесь будет урок, с которого стоит начать.</p>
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
            <p className="text-lg font-semibold text-ink">Курс «{course.title}» пройден</p>
            <p className="mt-1.5 text-ink-2">Все {course.lessonsCount} уроков завершены. Закрепите навыки в мини-проектах и Code Arena.</p>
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
  const eyebrow = fresh ? "начните курс" : started ? "продолжить урок" : "следующий урок";

  return (
    <Card variant="accent" padding="lg" className="relative overflow-hidden">
      <p className="font-mono text-sm text-primary">{`// ${eyebrow}`}</p>
      <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {courseModule && (
            <p className="text-sm text-ink-3">
              Модуль {moduleIndex + 1} · {courseModule.title}
            </p>
          )}
          <p className="mt-1 text-xl font-semibold text-ink sm:text-2xl">{lesson?.title ?? "Урок"}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {lesson && <Badge tone="violet">+{lesson.xpReward} XP за урок</Badge>}
            <Badge tone="neutral">
              <BookOpen className="size-3.5" aria-hidden />
              {course.title}
            </Badge>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <Button size="lg" disabled icon={<ArrowRight className="size-4" />}>
            {fresh ? "Начать" : "Продолжить"}
          </Button>
          <span className="text-xs text-ink-3">Страница урока — скоро</span>
        </div>
      </div>
    </Card>
  );
}
