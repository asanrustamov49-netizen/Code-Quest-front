"use client";

import { AskCat } from "@/components/ui/AskCat";
import { Check, ChevronRight, CircleHelp, Dices, FolderKanban, KeyRound, ListChecks, Lock, LogOut, RotateCw, Thermometer, Wallet } from "lucide-react";
import Link from "@/components/ui/Link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button, buttonClassName } from "@/components/ui/Button";
import { CatMascot } from "@/components/ui/CatMascot";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Card } from "@/components/ui/Card";
import { Cover } from "@/components/ui/Art";
import { CheckMark } from "@/components/ui/CheckMark";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useProjects } from "@/hooks/projects/useProjects";
import type { Project } from "@/types/project";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";
import { ProjectStatusBadge } from "./labels";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import { useI18n } from "@/hooks/i18n/useI18n";

function note(p: Project, pr: Dictionary["projects"], locale: Locale) {
  if (p.status === "completed") return p.completedAt ? pr.submittedOn(formatDate(locale, p.completedAt)) : pr.submitted;
  if (p.status === "locked") return p.requiredModule ? pr.lockedAfter(p.requiredModule.title) : pr.lockedYet;
  if (p.status === "in_progress") return pr.inProgress;
  return pr.available;
}

/** Сложность из поля level backend: сколько делений шкалы закрашено. */
const LEVEL_BARS: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3 };
/** Значок обложки — о чём проект: викторина, термометр, пароль, угадайка, список дел, расходы. */
const PROJECT_ICON: Record<string, ReactNode> = {
  "quiz-game": <CircleHelp />,
  "temperature-converter": <Thermometer />,
  "password-checker": <KeyRound />,
  "guess-number": <Dices />,
  "todo-list": <ListChecks />,
  "expense-tracker": <Wallet />,
};

function ProjectRow({ project: p, number }: { project: Project; number: number }) {
  const { t, locale } = useI18n();
  const pr = t.projects;
  const done = p.status === "completed";
  const locked = p.status === "locked";
  return (
    <Link
      href={`/projects/${p.id}`}
      className="group flex items-start gap-4 p-4 transition-colors hover:bg-sunken sm:p-5"
    >
      <span aria-hidden className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-control border border-line sm:w-36">
        <Cover icon={PROJECT_ICON[p.slug] ?? <FolderKanban />} badge={locked ? <Lock /> : done ? <Check /> : undefined} tone={number % 2 === 0 ? "violet" : "primary"} muted={locked} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className={cn("flex items-center gap-2 text-lg font-semibold", locked ? "text-ink-2" : "text-ink")}>
            {done && <CheckMark className="size-4 text-success" animated={false} />}
            {locked && <Lock className="size-4 text-ink-3" aria-hidden />}
            {p.title}
          </h3>
          <span className="sr-only">
            <ProjectStatusBadge status={p.status} />
          </span>
        </div>
        <p className="mt-1 text-ink-2">{p.description}</p>
        <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className={done ? "text-success" : "text-ink-2"}>{note(p, pr, locale)}</span>
          <span className="inline-flex items-center gap-1.5 text-ink-3">
            <span aria-hidden className="flex items-end gap-0.5">
              {[1, 2, 3].map((bar) => (
                <span key={bar} className={cn("w-1 rounded-sm", bar === 1 ? "h-1.5" : bar === 2 ? "h-2.5" : "h-3.5", bar <= (LEVEL_BARS[p.level] ?? 1) ? "bg-sky" : "bg-line")} />
              ))}
            </span>
            {pr.levelLabel(pr.level[p.level] ?? p.level)}
          </span>
          <span className="font-mono text-violet">+{p.xpReward} XP</span>
        </p>
      </div>
      <ChevronRight className="mt-2 size-5 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export default function Projects() {
  const { t, locale } = useI18n();
  const pr = t.projects;
  const session = useSession();
  const state = useProjects(useHasToken() === true);
  const logout = useLogout();
  const me = session.status === "ready" ? session.me : null;
  const ready = state.status === "ready" ? state.data : null;

  const shell = (children: ReactNode) => (
    <AppShell title={pr.title} user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }} stats={me?.stats ?? null} courseId={ready?.courseId ?? null} onLogout={me ? logout : undefined}>
      {children}
    </AppShell>
  );

  if (session.status === "error" || (session.status === "ready" && state.status === "error")) {
    const error = session.status === "error" ? session.error : state.status === "error" ? state.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{pr.loadError}</p>
        <p className="mt-1.5 text-ink-2">{error?.message}</p>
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
      <div className="flex flex-col gap-4" aria-busy="true" aria-label={pr.loading}>
        <div className="h-24 animate-pulse rounded-card bg-line/60" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>,
    );
  }

  const { projects } = ready;
  const completed = projects.filter((p) => p.status === "completed").length;

  const earned = projects.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.xpReward, 0);
  const total = projects.reduce((sum, p) => sum + p.xpReward, 0);
  const next = projects.find((p) => p.status === "in_progress") ?? projects.find((p) => p.status === "available") ?? projects.find((p) => p.status === "locked");

  return shell(
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">
        <PageIntro mood="happy" action={<AskCat prompt={t.askCat.projects} />}>{pr.lead}</PageIntro>
        {projects.length === 0 ? (
          <Card padding="lg">
            <p className="text-ink-2">{pr.empty}</p>
          </Card>
        ) : (
          <ol className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-raise">
            {projects.map((p, i) => (
              <li key={p.id}>
                <ProjectRow project={p} number={i + 1} />
              </li>
            ))}
          </ol>
        )}
      </div>

      {projects.length > 0 && (
        <aside className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <Card variant="raised" padding="lg">
            <h2 className="font-semibold text-ink">{pr.summaryTitle}</h2>
            <div className="mt-4 flex items-center gap-4">
              <ProgressRing value={completed} max={projects.length} label={`${pr.submittedCount} ${completed} ${pr.ofTotal(projects.length)}`}>
                <span className="block text-xl font-semibold text-ink tabular-nums">
                  {completed}/{projects.length}
                </span>
              </ProgressRing>
              <div className="min-w-0 text-sm">
                <p className="font-mono text-violet">{pr.xpEarned(earned)}</p>
                <p className="mt-1 text-ink-3">{pr.xpLeft(total - earned)}</p>
              </div>
            </div>
          </Card>
          <Card variant="raised" padding="lg" className="flex flex-col">
            <h2 className="font-semibold text-ink">{pr.nextTitle}</h2>
            {next ? (
              <>
                <p className="mt-3 flex items-center gap-2 font-medium text-ink">
                  {next.status === "locked" && <Lock className="size-4 shrink-0 text-ink-3" aria-hidden />}
                  {next.title}
                </p>
                <p className="mt-1 text-sm text-ink-3">{note(next, pr, locale)}</p>
                {next.status !== "locked" && (
                  <Link href={`/projects/${next.id}`} className={buttonClassName({ size: "sm", className: "mt-4 self-start" })}>
                    {pr.openNext}
                    <ChevronRight className="size-4" aria-hidden />
                  </Link>
                )}
              </>
            ) : (
              <div className="mt-3 flex items-center gap-3">
                <CatMascot mood="cheer" size={48} />
                <p className="text-sm text-ink-2">{pr.allDone}</p>
              </div>
            )}
            <p className="mt-4 border-t border-line pt-3 text-xs text-ink-3">{pr.tip}</p>
          </Card>
        </aside>
      )}
    </div>,
  );
}
