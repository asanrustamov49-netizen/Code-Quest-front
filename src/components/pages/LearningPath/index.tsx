"use client";

import { ArrowLeft, LogOut, RotateCw } from "lucide-react";
import Link from "@/components/ui/Link";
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
import { useI18n } from "@/hooks/i18n/useI18n";

export default function LearningPath({ courseId }: { courseId: number | null }) {
  const { t } = useI18n();
  const c = t.course;
  const session = useSession();
  const hasToken = useHasToken();
  const map = useCourseMap(courseId ?? 0, hasToken === true && courseId !== null);
  const logout = useLogout();
  const me = session.status === "ready" ? session.me : null;

  const shell = (children: ReactNode) => (
    <AppShell title={t.meta.pages.course} user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }} stats={me?.stats ?? null} courseId={map.status === "ready" ? courseId : null} onLogout={me ? logout : undefined}>
      <div className="flex flex-col gap-6">
        <Link
          href="/dashboard"
          className="inline-flex w-fit items-center gap-1.5 rounded-control px-1 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {c.toHome}
        </Link>
        {children}
      </div>
    </AppShell>
  );

  const notFound = courseId === null || (map.status === "error" && (map.error.code === "NOT_FOUND" || map.error.code === "VALIDATION_ERROR"));
  if (notFound) {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{c.notFound}</p>
        <p className="mt-1.5 text-ink-2">{c.notFoundText}</p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex h-10 items-center rounded-control bg-primary px-4 font-medium text-on-primary shadow-[0_6px_16px_-8px_var(--c-primary)] hover:bg-primary-hover"
        >
          {c.backHome}
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || map.status === "error") {
    const error = session.status === "error" ? session.error : map.status === "error" ? map.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{c.loadError}</p>
        <p className="mt-1.5 text-ink-2">{error?.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button icon={<RotateCw className="size-4" />} onClick={session.status === "error" ? session.retry : map.retry}>
            {t.actions.retry}
          </Button>
          <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
            {t.actions.logout}
          </Button>
        </div>
      </Card>,
    );
  }

  if (session.status === "loading" || map.status !== "ready") {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={c.loading}>
        <div className="h-48 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-24 animate-pulse rounded-card border border-line bg-surface" />
        {[0, 1].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>,
    );
  }

  const { course, progress, projects } = map.data;
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const courseDone = allLessons.length > 0 && allLessons.every((l) => l.status === "completed");
  // Кот ждёт у следующего урока, а если курс пройден — у последнего.
  const catLessonId = progress.nextLessonId ?? (courseDone ? (allLessons.at(-1)?.id ?? null) : null);

  return shell(
    <>
      <CourseHeader course={course} />
      {course.modules.length > 0 && <NextLessonCard course={course} progress={progress} />}
      {course.modules.length === 0 ? (
        <Card variant="plain" padding="lg">
          <p className="font-semibold text-ink">{c.noModules}</p>
          <p className="mt-1 text-ink-2">{c.noModulesText}</p>
        </Card>
      ) : (
        <ol
          className="relative flex flex-col gap-6 before:absolute before:top-6 before:bottom-6 before:left-[35px] before:w-0.5 before:bg-[repeating-linear-gradient(to_bottom,var(--c-line-strong)_0_4px,transparent_4px_10px)] sm:before:left-[39px]"
          aria-label={c.modulesLabel}
        >
          {course.modules.map((m, index) => (
            <li key={m.id}>
              <ModuleSection
                courseModule={m}
                index={index}
                nextLessonId={progress.nextLessonId}
                catLessonId={catLessonId}
                courseDone={courseDone}
                fresh={progress.lastLessonId === null}
                projects={projects.filter((p) => p.requiredModule?.id === m.id)}
              />
            </li>
          ))}
        </ol>
      )}
    </>,
  );
}
