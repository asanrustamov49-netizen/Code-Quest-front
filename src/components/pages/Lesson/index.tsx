"use client";

import { ArrowLeft, Lock, LogOut, RotateCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useLesson } from "@/hooks/lessons/useLesson";
import { EMPTY_THREAD, THEORY_THREAD, useMentor } from "@/hooks/mentor/useMentor";
import type { CourseDetail } from "@/types/course";
import type { Reward } from "@/types/lesson";
import { ExerciseCard } from "./ExerciseCard";
import { LessonFooter } from "./LessonFooter";
import { LessonCatCard, LessonCatFloat } from "./LessonCat";
import { useCatBuddy } from "@/hooks/ui/useCatBuddy";
import { LessonHeader, LessonOutline, type LessonPlace } from "./LessonHeader";
import { Markdown } from "./Markdown";
import { MentorPanel } from "./MentorPanel";
import { TheoryMentor } from "./TheoryMentor";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Место урока в курсе (номер модуля и урока) и следующий урок по порядку курса. */
function locate(course: CourseDetail, lessonId: number) {
  const flat = course.modules.flatMap((m, mi) =>
    m.lessons.map((l) => ({ ...l, number: `${mi + 1}.${l.position}`, moduleNumber: mi + 1, moduleTitle: m.title })),
  );
  const index = flat.findIndex((l) => l.id === lessonId);
  const current = flat[index];
  const place: LessonPlace | null = current
    ? { moduleNumber: current.moduleNumber, moduleTitle: current.moduleTitle, lessonNumber: current.number }
    : null;
  return { place, next: index >= 0 ? (flat[index + 1] ?? null) : null };
}

export default function LessonPage({ lessonId }: { lessonId: number | null }) {
  const { t } = useI18n();
  const l = t.lesson;
  const session = useSession();
  const hasToken = useHasToken();
  const state = useLesson(lessonId ?? 0, hasToken === true && lessonId !== null);
  const logout = useLogout();
  const toast = useToast();
  const mentor = useMentor(lessonId ?? 0);
  const cat = useCatBuddy();
  const [mentorFor, setMentorFor] = useState<number | null>(null);
  const me = session.status === "ready" ? session.me : null;
  const ready = state.status === "ready" ? state.data : null;

  const shell = (children: ReactNode, back?: { href: string; label: string }) => (
    <AppShell
      companion={false}
      title={t.meta.pages.lesson}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={ready?.stats ?? me?.stats ?? null}
      courseId={ready?.lesson.courseId ?? null}
      onLogout={me ? logout : undefined}
    >
      <div className="flex flex-col gap-6">
        <Link
          href={back?.href ?? "/dashboard"}
          className="inline-flex w-fit items-center gap-1.5 rounded-control px-1 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {back?.label ?? l.toHome}
        </Link>
        {children}
      </div>
    </AppShell>
  );

  const reward = (result: Reward, lessonCompleted: boolean) => {
    if (result.xpAwarded > 0) {
      toast.show({ kind: "xp", title: `+${result.xpAwarded} XP`, description: lessonCompleted ? l.toastLessonDone : l.toastTaskSolved });
    } else if (lessonCompleted) {
      toast.show({ kind: "success", title: l.toastLessonDone });
    }
    if (result.levelUp) toast.show({ kind: "success", title: l.toastLevel, description: l.toastLevelText });
    for (const a of result.newAchievements) toast.show({ kind: "achievement", title: l.toastAchievement(a.title), description: a.description });
  };

  const error = state.status === "error" ? state.error : null;
  if (lessonId === null || error?.code === "NOT_FOUND" || error?.code === "VALIDATION_ERROR") {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{l.notFound}</p>
        <p className="mt-1.5 text-ink-2">{l.notFoundText}</p>
        <Link href="/dashboard" className={buttonClassName({ className: "mt-5" })}>
          {l.backHome}
        </Link>
      </Card>,
    );
  }

  if (error?.code === "LESSON_LOCKED") {
    return shell(
      <Card variant="raised" padding="lg" className="flex max-w-lg flex-col items-start gap-4">
        <span className="grid size-11 place-items-center rounded-control bg-sunken text-ink-3">
          <Lock className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-lg font-semibold text-ink">{l.locked}</p>
          <p className="mt-1.5 text-ink-2">{error.message}</p>
        </div>
        <Link href="/dashboard" className={buttonClassName()}>
          {l.toHome}
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || error) {
    const shown = session.status === "error" ? session.error : error;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{l.loadError}</p>
        <p className="mt-1.5 text-ink-2">{shown?.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button icon={<RotateCw className="size-4" />} onClick={session.status === "error" ? session.retry : state.retry}>
            {t.actions.retry}
          </Button>
          <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
            {t.actions.logout}
          </Button>
        </div>
      </Card>,
    );
  }

  if (session.status === "loading" || !ready) {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={l.loading}>
        <div className="flex flex-col gap-3">
          <div className="h-4 w-40 animate-pulse rounded bg-line" />
          <div className="h-9 w-2/3 animate-pulse rounded bg-line" />
        </div>
        <div className="h-72 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-56 animate-pulse rounded-card border border-line bg-surface" />
      </div>,
    );
  }

  const { lesson, course } = ready;
  const { place, next } = locate(course, lesson.id);
  const mentorIndex = lesson.exercises.findIndex((e) => e.id === mentorFor);
  const mentorExercise = lesson.exercises[mentorIndex];
  const mentorContext =
    mentorFor === THEORY_THREAD ? l.theoryContext : mentorExercise ? l.taskContext(mentorIndex + 1, l.types[mentorExercise.type] ?? mentorExercise.type) : null;
  const mentorPanel = (variant: "aside" | "sheet") =>
    mentorFor !== null &&
    mentorContext && (
      <MentorPanel
        variant={variant}
        thread={mentor.threads[mentorFor] ?? EMPTY_THREAD}
        context={mentorContext}
        onClose={() => setMentorFor(null)}
      />
    );
  const theoryThread = mentor.threads[THEORY_THREAD] ?? EMPTY_THREAD;

  return shell(
    <div className={mentorContext ? "grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]" : "grid gap-8 xl:grid-cols-[minmax(0,1fr)_240px]"}>
      <div className="flex min-w-0 flex-col gap-8">
        <LessonHeader lesson={lesson} place={place} />

        <section id="theory" aria-label={l.theory} className="scroll-mt-24 rounded-card border border-line bg-surface p-5 sm:p-8">
          <Markdown source={lesson.contentMd} skipFirstHeading />
          <TheoryMentor
            thread={theoryThread}
            onAsk={() => {
              setMentorFor(THEORY_THREAD);
              void mentor.ask(THEORY_THREAD, { action: "theory" });
            }}
            onOpen={() => setMentorFor(THEORY_THREAD)}
          />
        </section>

        {lesson.exercises.length > 0 && (
          <section aria-labelledby="practice" className="flex flex-col gap-4">
            <div>
              <h2 id="practice" className="text-xl font-semibold text-ink">
                {l.practice}
              </h2>
              <p className="mt-0.5 text-ink-2">{l.practiceNote}</p>
            </div>
            <ol className="flex flex-col gap-5">
              {lesson.exercises.map((exercise, i) => (
                <li key={exercise.id}>
                  <ExerciseCard
                    language={lesson.language ?? "javascript"}
                    exercise={exercise}
                    number={i + 1}
                    userId={session.me.user.id}
                    mentor={{
                      thread: mentor.threads[exercise.id] ?? EMPTY_THREAD,
                      onAsk: (ask) => {
                        if (ask.action === "hint") cat.react("hint");
                        setMentorFor(exercise.id);
                        void mentor.ask(exercise.id, ask);
                      },
                      onOpen: () => setMentorFor(exercise.id),
                    }}
                    onResult={(result) => {
                      cat.react(result.passed ? (result.lessonCompleted ? "lessonDone" : "passed") : "failed");
                      if (!result.passed) return;
                      state.markSolved(exercise.id);
                      reward(result, result.lessonCompleted);
                      state.refresh();
                    }}
                  />
                </li>
              ))}
            </ol>
          </section>
        )}

        <LessonFooter
          lesson={lesson}
          next={next}
          onCompleted={(result) => {
            cat.react("lessonDone");
            reward(result, result.xpAwarded > 0);
            state.refresh();
          }}
        />
      </div>
      <aside className="hidden xl:block">
        {mentorContext ? (
          mentorPanel("aside")
        ) : (
          <div className="sticky top-22 flex flex-col gap-4">
            <LessonCatCard event={cat.event} n={cat.n} mood={cat.mood} />
            <LessonOutline lesson={lesson} />
          </div>
        )}
      </aside>
      {mentorPanel("sheet")}
      <LessonCatFloat event={cat.event} n={cat.n} mood={cat.mood} hidden={mentorFor !== null} />
    </div>,
    { href: `/courses/${lesson.courseId}`, label: l.courseMap },
  );
}
