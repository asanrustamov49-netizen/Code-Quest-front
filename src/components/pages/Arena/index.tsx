"use client";

import { AskCat } from "@/components/ui/AskCat";
import { Bug, Check, ChevronRight, EyeOff, LogOut, RotateCw, Sparkles, Swords, Trophy, Unlock, WandSparkles } from "lucide-react";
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
import { useArena } from "@/hooks/arena/useArena";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import type { ArenaTask } from "@/types/arena";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { Dictionary } from "@/i18n/dictionaries";


/** Иконки правил арены — по порядку `arena.rules`. */
const RULE_ICONS = [WandSparkles, EyeOff, Sparkles, Unlock];

function progressNote(t: ArenaTask, tr: Dictionary) {
  if (t.solved) return tr.arena.solved;
  if (t.attempts === 0) return tr.arena.notStarted;
  return tr.units.attempts(t.attempts);
}

function TaskRow({ task: t, number }: { task: ArenaTask; number: number }) {
  const { t: tr } = useI18n();
  const ar = tr.arena;
  return (
    <Link
      href={`/arena/${t.id}`}
      className="group flex items-start gap-4 p-4 transition-colors hover:bg-sunken sm:p-5"
    >
      <span aria-hidden className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-control border border-line sm:w-36">
        <Cover icon={t.solved ? <Trophy /> : t.type === "fix_bug" ? <Bug /> : <Swords />} tone={t.solved ? "primary" : "sky"} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-ink">
            {t.solved && <CheckMark className="size-4 text-success" animated={false} />}
            {ar.task(number)}
          </h3>
          <span className="text-sm text-ink-3">{ar.kind[t.type] ?? t.type}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-ink-2">{t.prompt}</p>
        <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span className={t.solved ? "text-success" : "text-ink-2"}>{progressNote(t, tr)}</span>
          {t.reviewAvailable && <span className="text-ink-3">{ar.reviewOpen}</span>}
          <span className="font-mono text-violet">+{t.xpReward} XP</span>
        </p>
      </div>
      <ChevronRight className="mt-2 size-5 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export default function Arena() {
  const { t: tr } = useI18n();
  const ar = tr.arena;
  const session = useSession();
  const state = useArena(useHasToken() === true);
  const logout = useLogout();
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
      {children}
    </AppShell>
  );

  if (session.status === "error" || (session.status === "ready" && state.status === "error")) {
    const error = session.status === "error" ? session.error : state.status === "error" ? state.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{ar.loadError}</p>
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
      <div className="flex flex-col gap-4" aria-busy="true" aria-label={ar.loading}>
        <div className="h-24 animate-pulse rounded-card bg-line/60" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>,
    );
  }

  const { tasks } = ready;
  const solved = tasks.filter((t) => t.solved).length;

  const earned = tasks.filter((t) => t.solved).reduce((sum, t) => sum + t.xpReward, 0);
  const nextIndex = tasks.findIndex((t) => !t.solved);
  const next = nextIndex >= 0 ? tasks[nextIndex] : null;

  return shell(
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">
        <PageIntro mood="thinking" action={<AskCat prompt={tr.askCat.arena} />}>{ar.intro}</PageIntro>
        {tasks.length === 0 ? (
          <Card padding="lg">
            <p className="text-ink-2">{ar.empty}</p>
          </Card>
        ) : (
          <ol className="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-raise">
            {tasks.map((t, i) => (
              <li key={t.id}>
                <TaskRow task={t} number={i + 1} />
              </li>
            ))}
          </ol>
        )}
      </div>

      {tasks.length > 0 && (
        <aside className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <Card variant="raised" padding="lg" className="flex flex-col">
            <h2 className="font-semibold text-ink">{ar.summaryTitle}</h2>
            <div className="mt-4 flex items-center gap-4">
              <ProgressRing value={solved} max={tasks.length} label={`${ar.solvedCount} ${solved} ${tr.projects.ofTotal(tasks.length)}`}>
                <span className="block text-xl font-semibold text-ink tabular-nums">
                  {solved}/{tasks.length}
                </span>
              </ProgressRing>
              <p className="min-w-0 font-mono text-sm text-violet">{tr.projects.xpEarned(earned)}</p>
            </div>
            <div className="mt-4 border-t border-line pt-4">
              {next ? (
                <>
                  <p className="text-xs font-medium text-ink-3">{ar.nextTitle}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-2">
                    <span className="font-medium text-ink">{ar.task(nextIndex + 1)}.</span> {next.prompt}
                  </p>
                  <Link href={`/arena/${next.id}`} className={buttonClassName({ size: "sm", className: "mt-3" })}>
                    {ar.solve}
                    <ChevronRight className="size-4" aria-hidden />
                  </Link>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <CatMascot mood="cheer" size={48} />
                  <p className="text-sm text-ink-2">{ar.allSolved}</p>
                </div>
              )}
            </div>
          </Card>
          <Card variant="raised" padding="lg">
            <h2 className="font-semibold text-ink">{ar.rulesTitle}</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-ink-2">
              {ar.rules.map((rule, i) => {
                const Icon = RULE_ICONS[i] ?? Check;
                return (
                  <li key={rule} className="flex items-center gap-2.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-control bg-primary-soft text-primary" aria-hidden>
                      <Icon className="size-3.5" />
                    </span>
                    {rule}
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      )}
    </div>,
  );
}
