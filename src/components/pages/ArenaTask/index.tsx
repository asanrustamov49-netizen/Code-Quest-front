"use client";

import { ArrowLeft, ArrowRight, LogOut, RotateCw } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Inline } from "@/components/pages/Lesson/Markdown";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { useArena } from "@/hooks/arena/useArena";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import type { SubmitResult } from "@/types/lesson";
import { Review } from "./Review";
import { useI18n } from "@/hooks/i18n/useI18n";

const CodeExercise = dynamic(() => import("@/components/pages/CodeEditor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

function EditorLoading() {
  return <div className="min-h-72 animate-pulse rounded-control border border-line bg-surface" aria-label={useI18n().t.lesson.code.loadingEditor} />;
}

export default function ArenaTaskPage({ taskId }: { taskId: number | null }) {
  const { t: tr } = useI18n();
  const ar = tr.arena;
  const session = useSession();
  const state = useArena(useHasToken() === true && taskId !== null);
  const logout = useLogout();
  const toast = useToast();
  const me = session.status === "ready" ? session.me : null;
  const ready = state.status === "ready" ? state.data : null;

  const shell = (children: ReactNode) => (
    <AppShell
      title="Code Arena"
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={me?.stats ?? null}
      courseId={ready?.courseId ?? null}
      onLogout={me ? logout : undefined}
    >
      <div className="flex max-w-4xl flex-col gap-6">
        <Link href="/arena" className="inline-flex w-fit items-center gap-1.5 rounded-control px-1 text-sm text-ink-2 hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          {ar.all}
        </Link>
        {children}
      </div>
    </AppShell>
  );

  const reward = (result: SubmitResult) => {
    if (result.xpAwarded > 0) toast.show({ kind: "xp", title: `+${result.xpAwarded} XP`, description: ar.toastSolved });
    if (result.levelUp) toast.show({ kind: "success", title: tr.lesson.toastLevel, description: tr.lesson.toastLevelText });
    for (const a of result.newAchievements) toast.show({ kind: "achievement", title: tr.lesson.toastAchievement(a.title), description: a.description });
  };

  const index = ready && taskId !== null ? ready.tasks.findIndex((t) => t.id === taskId) : -1;

  if (taskId === null || (ready && index === -1)) {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{ar.notFound}</p>
        <p className="mt-1.5 text-ink-2">{ar.notFoundText}</p>
        <Link href="/arena" className={buttonClassName({ className: "mt-5" })}>
          {ar.all}
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || state.status === "error") {
    const error = session.status === "error" ? session.error : state.status === "error" ? state.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{ar.loadOneError}</p>
        <p className="mt-1.5 text-ink-2">{error?.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button icon={<RotateCw className="size-4" />} onClick={session.status === "error" ? session.retry : state.retry}>
            {tr.actions.retry}
          </Button>
          <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
            {tr.actions.logout}
          </Button>
        </div>
      </Card>,
    );
  }

  if (!me || !ready) {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={ar.loadingOne}>
        <div className="h-24 w-2/3 animate-pulse rounded bg-line" />
        <div className="h-80 animate-pulse rounded-card border border-line bg-surface" />
      </div>,
    );
  }

  const task = ready.tasks[index];
  const next = ready.tasks[index + 1] ?? null;

  return shell(
    <>
      <header className="flex flex-col gap-3">
        <p className="text-sm text-ink-3">{ar.position(index + 1, ready.tasks.length)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {task.solved ? <Badge tone="success">{ar.solvedBadge}</Badge> : <Badge tone="primary">{ar.unsolvedBadge}</Badge>}
          <Badge tone={task.type === "fix_bug" ? "warning" : "neutral"}>{ar.kind[task.type] ?? task.type}</Badge>
          <Badge tone="violet">{ar.xp(task.xpReward)}</Badge>
          {task.attempts > 0 && (
            <span className="text-sm text-ink-3">
              {tr.units.attempts(task.attempts)}
            </span>
          )}
        </div>
        <p className="text-lg leading-relaxed text-ink">
          <Inline text={task.prompt} />
        </p>
        <p className="text-sm text-ink-3">{ar.noMentor}</p>
      </header>

      <CodeExercise
        exercise={task}
        userId={me.user.id}
        onResult={(result) => {
          reward(result);
          state.refresh();
        }}
      />

      <Review task={task} />

      {next && (
        <Link href={`/arena/${next.id}`} className={buttonClassName({ variant: task.solved ? "primary" : "secondary", className: "self-end" })}>
          {ar.next}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </>,
  );
}
