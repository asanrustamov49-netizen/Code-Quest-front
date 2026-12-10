"use client";

import { AskCat } from "@/components/ui/AskCat";
import { ArrowLeft, Lock, LogOut, RotateCw, Trophy } from "lucide-react";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CodeBlock } from "@/components/pages/Lesson/Markdown";
import { OpenTests } from "@/components/pages/CodeEditor/TestResults";
import { ProjectStatusBadge } from "@/components/pages/Projects/labels";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useProject } from "@/hooks/projects/useProject";
import type { ProjectCompleteResult } from "@/types/project";
import { formatDate } from "@/utils/format";
import { Checklist } from "./Checklist";
import { ProjectCode } from "./ProjectCode";
import { useI18n } from "@/hooks/i18n/useI18n";

export default function ProjectDetailPage({ projectId }: { projectId: number | null }) {
  const { t, locale } = useI18n();
  const pr = t.projects;
  const session = useSession();
  const hasToken = useHasToken();
  const state = useProject(projectId ?? 0, hasToken === true && projectId !== null);
  const logout = useLogout();
  const toast = useToast();
  const me = session.status === "ready" ? session.me : null;
  const ready = state.status === "ready" ? state.data : null;

  const shell = (children: ReactNode) => (
    <AppShell
      title={t.meta.pages.project}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={ready?.stats ?? me?.stats ?? null}
      courseId={ready?.courseId ?? null}
      onLogout={me ? logout : undefined}
      width="wide"
    >
      <div className="flex flex-col gap-6">
        <Link href="/projects" className="inline-flex w-fit items-center gap-1.5 rounded-control px-1 text-sm text-ink-2 hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          {pr.all}
        </Link>
        {children}
      </div>
    </AppShell>
  );

  const reward = (result: ProjectCompleteResult) => {
    if (result.xpAwarded > 0) toast.show({ kind: "xp", title: `+${result.xpAwarded} XP`, description: pr.toastDone });
    else if (result.projectCompleted) toast.show({ kind: "success", title: pr.toastDone });
    if (result.levelUp) toast.show({ kind: "success", title: t.lesson.toastLevel, description: t.lesson.toastLevelText });
    for (const a of result.newAchievements) toast.show({ kind: "achievement", title: t.lesson.toastAchievement(a.title), description: a.description });
  };

  const error = state.status === "error" ? state.error : null;
  if (projectId === null || error?.code === "NOT_FOUND" || error?.code === "VALIDATION_ERROR") {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{pr.notFound}</p>
        <p className="mt-1.5 text-ink-2">{pr.notFoundText}</p>
        <Link href="/projects" className={buttonClassName({ className: "mt-5" })}>
          {pr.all}
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || error) {
    const shown = session.status === "error" ? session.error : error;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{pr.loadOneError}</p>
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

  if (!me || !ready) {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={pr.loadingOne}>
        <div className="h-24 w-2/3 animate-pulse rounded bg-line" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-80 animate-pulse rounded-card border border-line bg-surface" />
          <div className="h-64 animate-pulse rounded-card border border-line bg-surface" />
        </div>
      </div>,
    );
  }

  const { project } = ready;
  const locked = project.status === "locked";

  return shell(
    <>
      <header className="flex max-w-3xl flex-col gap-3">
        <div>
          <p className="text-sm text-ink-3">{pr.note(project.position)}</p>
          <h2 className="mt-1.5 text-2xl font-semibold text-balance text-ink sm:text-[2rem] sm:leading-tight">{project.title}</h2>
          <p className="mt-2 text-ink-2">{project.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ProjectStatusBadge status={project.status} />
          <Badge tone="violet">{pr.xp(project.xpReward)}</Badge>
          <Badge>{pr.levelLabel(pr.level[project.level] ?? project.level)}</Badge>
          <AskCat prompt={t.askCat.project(project.title)} className="ml-1" />
        </div>
      </header>

      {locked && (
        <Card variant="plain" className="flex max-w-3xl items-start gap-3 border-dashed">
          <Lock className="mt-0.5 size-5 shrink-0 text-ink-3" aria-hidden />
          <div>
            <p className="font-medium text-ink">
              {pr.lockedProject(project.requiredModule?.title ?? null)}
            </p>
            <p className="mt-0.5 text-ink-2">{pr.lockedText}</p>
            {ready.courseId !== null && (
              <Link href={`/courses/${ready.courseId}`} className={buttonClassName({ variant: "secondary", size: "sm", className: "mt-3" })}>
                {t.lesson.courseMap}
              </Link>
            )}
          </div>
        </Card>
      )}

      {project.status === "completed" && (
        <Card variant="plain" className="flex max-w-3xl items-start gap-3 border-success/45 bg-success-soft">
          <Trophy className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div>
            <p className="font-medium text-success">{pr.doneOn(project.completedAt ? formatDate(locale, project.completedAt) : null)}</p>
            <p className="mt-0.5 text-ink-2">{pr.doneText}</p>
          </div>
        </Card>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="xl:sticky xl:top-22 xl:col-start-2 xl:row-start-1">
          <Checklist
            items={project.checklist}
            disabled={locked}
            saving={state.saving}
            error={state.checklistError}
            onToggle={state.toggleItem}
          />
        </div>

        <section aria-labelledby="code-title" className="flex min-w-0 flex-col gap-3 xl:col-start-1 xl:row-start-1">
          <h3 id="code-title" className="text-xl font-semibold text-ink">
            {locked ? pr.starterCode : pr.yourCode}
          </h3>
          {locked ? (
            <>
              <CodeBlock code={project.starterCode} label={`${project.slug}.js`} />
              {project.tests.length > 0 && <OpenTests tests={project.tests} hiddenNote={false} />}
            </>
          ) : (
            <ProjectCode
              project={project}
              userId={me.user.id}
              onResult={(result) => {
                reward(result);
                state.refresh();
              }}
            />
          )}
        </section>
      </div>
    </>,
  );
}
