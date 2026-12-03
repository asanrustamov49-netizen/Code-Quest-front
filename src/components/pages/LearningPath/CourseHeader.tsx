import { ArrowRight, PartyPopper } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { CourseDetail, CourseLevel, Progress } from "@/types/course";
import { plural } from "@/utils/format";

const LEVEL: Record<CourseLevel, string> = { beginner: "начальный", intermediate: "средний", advanced: "продвинутый" };

export function CourseHeader({ course }: { course: CourseDetail }) {
  const lessonsXp = course.modules.reduce((sum, m) => sum + m.lessons.reduce((s, l) => s + l.xpReward, 0), 0);

  return (
    <Card variant="raised" padding="lg">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-2xl">
          <p className="font-mono text-sm text-ink-3">{`// курс · ${course.language} · ${LEVEL[course.level] ?? course.level}`}</p>
          <h2 className="mt-1.5 text-2xl font-semibold text-ink sm:text-3xl">{course.title}</h2>
          {course.description && <p className="mt-2 text-ink-2">{course.description}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge>
              {course.modules.length} {plural(course.modules.length, ["модуль", "модуля", "модулей"])}
            </Badge>
            <Badge>
              {course.lessonsCount} {plural(course.lessonsCount, ["урок", "урока", "уроков"])}
            </Badge>
            <Badge tone="violet">{lessonsXp} XP за уроки</Badge>
          </div>
        </div>
        <div className="w-full shrink-0 md:w-64">
          <p className="text-4xl font-semibold tabular-nums text-ink">{course.progressPercent}%</p>
          <ProgressBar
            className="mt-2"
            value={course.completedLessons}
            max={course.lessonsCount}
            label={`Прогресс курса «${course.title}»`}
            valueText={`${course.completedLessons} из ${course.lessonsCount}`}
          />
          <p className="mt-1.5 text-sm text-ink-3">
            Пройдено уроков: {course.completedLessons} из {course.lessonsCount}
          </p>
        </div>
      </div>
    </Card>
  );
}

export function NextLessonCard({ course, progress }: { course: CourseDetail; progress: Progress }) {
  if (progress.nextLessonId === null) {
    return (
      <Card variant="accent" padding="lg" className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-control bg-success-soft text-success">
          <PartyPopper className="size-5 animate-pop" aria-hidden />
        </span>
        <div>
          <p className="text-lg font-semibold text-ink">Курс пройден</p>
          <p className="mt-1 text-ink-2">Все уроки завершены. Ниже — мини-проекты, которые открылись по ходу курса.</p>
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
        <p className="font-mono text-sm text-primary">{`// ${fresh ? "начните отсюда" : started ? "продолжить урок" : "следующий урок"}`}</p>
        <p className="mt-1 truncate text-lg font-semibold text-ink">
          {courseModule && (
            <span className="font-mono text-ink-3">
              {moduleIndex + 1}.{lesson?.position}{" "}
            </span>
          )}
          {lesson?.title ?? "Урок"}
        </p>
        {courseModule && <p className="text-sm text-ink-3">Модуль «{courseModule.title}»</p>}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
        <Button disabled icon={<ArrowRight className="size-4" />}>
          {fresh ? "Начать урок" : "Открыть урок"}
        </Button>
        <span className="text-xs text-ink-3">Страница урока — скоро</span>
      </div>
    </Card>
  );
}
