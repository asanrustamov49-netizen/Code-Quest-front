"use client";

import { ArrowLeft, LogOut, RotateCw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useCourseMap } from "@/hooks/courses/useCourseMap";
import { CourseHeader, NextLessonCard } from "./CourseHeader";
import { ModuleSection } from "./ModuleSection";

export default function LearningPath({ courseId }: { courseId: number | null }) {
  const session = useSession();
  const hasToken = useHasToken();
  const map = useCourseMap(courseId ?? 0, hasToken === true && courseId !== null);
  const logout = useLogout();
  const me = session.status === "ready" ? session.me : null;

  const shell = (children: ReactNode) => (
    <AppShell title="Карта курса" user={me?.user ?? null} stats={me?.stats ?? null} courseId={map.status === "ready" ? courseId : null} onLogout={me ? logout : undefined}>
      <div className="flex flex-col gap-6">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 rounded-control px-1 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          На главную
        </Link>
        {children}
      </div>
    </AppShell>
  );

  const notFound = courseId === null || (map.status === "error" && (map.error.code === "NOT_FOUND" || map.error.code === "VALIDATION_ERROR"));
  if (notFound) {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">Курс не найден</p>
        <p className="mt-1.5 text-ink-2">Такого курса нет или он ещё не опубликован.</p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-10 items-center rounded-control bg-primary px-4 font-medium text-on-primary shadow-[0_3px_0_var(--c-primary-edge)] hover:bg-primary-hover"
        >
          Вернуться на главную
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || map.status === "error") {
    const error = session.status === "error" ? session.error : map.status === "error" ? map.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">Не удалось загрузить карту курса</p>
        <p className="mt-1.5 text-ink-2">{error?.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button icon={<RotateCw className="size-4" />} onClick={session.status === "error" ? session.retry : map.retry}>
            Повторить
          </Button>
          <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
            Выйти
          </Button>
        </div>
      </Card>,
    );
  }

  if (session.status === "loading" || map.status !== "ready") {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Загружаем карту курса">
        <div className="h-48 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-24 animate-pulse rounded-card border border-line bg-surface" />
        {[0, 1].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>,
    );
  }

  const { course, progress, projects } = map.data;

  return shell(
    <>
      <CourseHeader course={course} />
      {course.modules.length > 0 && <NextLessonCard course={course} progress={progress} />}
      {course.modules.length === 0 ? (
        <Card variant="plain" padding="lg">
          <p className="font-semibold text-ink">В курсе пока нет модулей</p>
          <p className="mt-1 text-ink-2">Уроки появятся здесь, когда их опубликуют.</p>
        </Card>
      ) : (
        <ol className="flex flex-col gap-5" aria-label="Модули курса">
          {course.modules.map((m, index) => (
            <li key={m.id}>
              <ModuleSection
                courseModule={m}
                index={index}
                nextLessonId={progress.nextLessonId}
                lastLessonId={progress.lastLessonId}
                projects={projects.filter((p) => p.requiredModule?.id === m.id)}
              />
            </li>
          ))}
        </ol>
      )}
      <p className="text-sm text-ink-3">Уроки откроются для перехода, когда появится страница урока. Статусы и прогресс — из вашего аккаунта.</p>
    </>,
  );
}
