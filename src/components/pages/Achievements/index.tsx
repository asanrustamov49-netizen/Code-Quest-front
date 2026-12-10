"use client";

import { AskCat } from "@/components/ui/AskCat";
import { LogOut, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Medal } from "@/components/ui/Art";
import { useAchievements } from "@/hooks/achievements/useAchievements";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { formatNumber } from "@/utils/format";
import { AchievementList } from "./AchievementList";
import { LevelRuler } from "./LevelRuler";
import { useI18n } from "@/hooks/i18n/useI18n";


function Stat({ label, value, note }: { label: string; value: ReactNode; note: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3.5 sm:px-5">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums text-ink">{value}</dd>
      <dd className="text-sm text-ink-3">{note}</dd>
    </div>
  );
}

export default function Achievements() {
  const { t, locale } = useI18n();
  const a = t.achievements;
  const session = useSession();
  const state = useAchievements(useHasToken() === true);
  const logout = useLogout();
  const me = session.status === "ready" ? session.me : null;
  const ready = state.status === "ready" ? state.data : null;

  const shell = (children: ReactNode) => (
    <AppShell
      title={t.meta.pages.achievements}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={ready?.stats ?? me?.stats ?? null}
      courseId={ready?.course?.id ?? null}
      onLogout={me ? logout : undefined}
    >
      {children}
    </AppShell>
  );

  if (session.status === "error" || (session.status === "ready" && state.status === "error")) {
    const error = session.status === "error" ? session.error : state.status === "error" ? state.error : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{a.loadError}</p>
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
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={a.loading}>
        <div className="h-52 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-24 animate-pulse rounded-card border border-line bg-surface" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-card border border-line bg-surface" />
          ))}
        </div>
      </div>,
    );
  }

  const { stats, achievements, course } = ready;
  const earned = achievements.filter((a) => a.earned).length;

  return shell(
    <div className="flex flex-col gap-8">
      <section aria-labelledby="level-title">
        <Card variant="raised" padding="lg">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex items-center gap-4">
              <Medal earned tone="violet" className="size-20">
                <span className="text-3xl font-semibold tabular-nums">{stats.level}</span>
              </Medal>
              <div>
              <h2 id="level-title" className="text-2xl font-semibold text-ink sm:text-[2rem] sm:leading-tight">
                {t.shell.level(stats.level)}
              </h2>
              <p className="mt-1 text-ink-2">
                {t.shell.toLevelLeft(stats.level + 1, formatNumber(locale, stats.xpToNextLevel))}
              </p>
              </div>
            </div>
            <p className="max-w-xs text-sm text-ink-3">{a.xpRules}</p>
          </div>
          <div className="mt-4">
            <LevelRuler stats={stats} />
          </div>
        </Card>
      </section>

      <section aria-labelledby="stats-title">
        <h2 id="stats-title" className="sr-only">
          {a.stats}
        </h2>
        <Card padding="none" className="overflow-hidden shadow-raise">
          <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4 [&>div]:bg-surface">
            <Stat label={a.xp} value={`${formatNumber(locale, stats.xp)} XP`} note={a.allTime} />
            <Stat
              label={a.streak}
              value={a.days(stats.streakCurrent)}
              note={a.best(stats.streakBest)}
            />
            <Stat label={a.today} value={`${formatNumber(locale, stats.todayXp)} XP`} note={a.dayGoal(formatNumber(locale, stats.dailyGoalXp))} />
            <Stat
              label={a.lessons}
              value={course ? a.of(course.completedLessons, course.lessonsCount) : "—"}
              note={course ? a.course(course.title) : a.noCourses}
            />
          </dl>
        </Card>
      </section>

      <section aria-labelledby="catalog-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="catalog-title" className="text-xl font-semibold text-ink">
            {a.title}
          </h2>
          <p className="text-ink-2">
            {a.earnedCount} <span className="font-semibold tabular-nums text-ink">{earned}</span> {a.ofTotal(achievements.length)}
          </p>
          <AskCat prompt={t.askCat.achievements} />
        </div>
        <AchievementList achievements={achievements} />
      </section>
    </div>,
  );
}
