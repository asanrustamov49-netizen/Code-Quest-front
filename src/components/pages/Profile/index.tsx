"use client";

import { AskCat } from "@/components/ui/AskCat";
import { Flame, LogOut, Medal, RotateCw, Settings, ShieldCheck, Trophy } from "lucide-react";
import { ProgressRing } from "@/components/ui/ProgressRing";
import Link from "@/components/ui/Link";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { ProfileBanner } from "./ProfileBanner";
import { Button, buttonClassName } from "@/components/ui/Button";
import { ActivityCalendar } from "@/components/ui/ActivityCalendar";
import { Card } from "@/components/ui/Card";
import { useActivity } from "@/hooks/gamification/useActivity";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useProjects } from "@/hooks/projects/useProjects";
import type { Me } from "@/types/auth";
import { formatNumber, levelProgress } from "@/utils/format";
import { CompletedProjects } from "./CompletedProjects";
import { ProfileEditor } from "./ProfileEditor";
import { useI18n } from "@/hooks/i18n/useI18n";

function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <Card id={id} variant="raised" padding="lg" className="flex scroll-mt-24 flex-col gap-4">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {children}
    </Card>
  );
}

export default function Profile() {
  const { t, locale } = useI18n();
  const pf = t.profile;
  const session = useSession();
  const hasToken = useHasToken() === true;
  const projects = useProjects(hasToken);
  const activity = useActivity(hasToken);
  const logout = useLogout();
  const [updatedMe, setUpdatedMe] = useState<Me | null>(null);
  const me = session.status === "ready" ? (updatedMe ?? session.me) : null;

  const shell = (children: ReactNode) => (
    <AppShell
      title={t.meta.pages.profile}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={me?.stats ?? null}
      courseId={projects.status === "ready" ? projects.data.courseId : null}
      onLogout={me ? logout : undefined}
    >
      {children}
    </AppShell>
  );

  if (session.status === "error") {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{pf.loadError}</p>
        <p className="mt-1.5 text-ink-2">{session.error.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button icon={<RotateCw className="size-4" />} onClick={session.retry}>
            {t.actions.retry}
          </Button>
          <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
            {t.actions.logout}
          </Button>
        </div>
      </Card>,
    );
  }

  if (!me) {
    return shell(
      <div className="flex flex-col gap-6" aria-busy="true" aria-label={pf.loading}>
        <div className="h-24 w-2/3 animate-pulse rounded bg-line" />
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-48 animate-pulse rounded-card border border-line bg-surface" />
        ))}
      </div>,
    );
  }

  const { user, profile, stats } = me;
  const lvl = levelProgress(stats.xp, stats.level);

  return shell(
    <div className="flex flex-col gap-6">
      <ProfileBanner
        name={user.name}
        avatar={profile.avatar}
        photoUrl={profile.photoUrl}
        coverUrl={profile.coverUrl}
        onChange={(kind, url) =>
          setUpdatedMe({ ...me, profile: { ...profile, [kind === "photo" ? "photoUrl" : "coverUrl"]: url } })
        }
      >
        <div className="min-w-0 flex-1">
          <h2 title={user.name} className="truncate text-2xl font-semibold text-ink sm:text-[2rem] sm:leading-tight">{user.name}</h2>
          <p className="mt-1 text-ink-2">
            {pf.level} <span className="font-semibold text-ink">{stats.level}</span>
            <span className="mx-2 text-ink-3" aria-hidden>
              /
            </span>
            <span className="font-mono tabular-nums">{formatNumber(locale, stats.xp)} XP</span>
          </p>
        </div>
        <ProfileEditor name={user.name} avatar={profile.avatar} onUpdated={setUpdatedMe} />
        <AskCat prompt={t.askCat.profile} />
        <Link href="/achievements" className={buttonClassName({ variant: "secondary", size: "sm" })}>
          <Trophy className="size-4" aria-hidden />
          {pf.stats}
        </Link>
        <Link href="/settings" className={buttonClassName({ variant: "secondary", size: "sm" })}>
          <Settings className="size-4" aria-hidden />
          {t.meta.pages.settings}
        </Link>
        {/* На телефоне в нижней панели админки нет — вход в неё отсюда. */}
        {user.role === "admin" && (
          <Link href="/admin" className={buttonClassName({ variant: "secondary", size: "sm" })}>
            <ShieldCheck className="size-4" aria-hidden />
            {t.nav.admin}
          </Link>
        )}
      </ProfileBanner>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          <ActivityCalendar state={activity} goal={profile.dailyGoalXp} />

          <Section title={pf.projects}>
            <CompletedProjects state={projects} onRetry={projects.retry} />
          </Section>
        </div>

        <Card variant="raised" padding="lg" className="lg:sticky lg:top-24 max-lg:order-first">
          <h3 className="text-lg font-semibold text-ink">{pf.statsTitle}</h3>
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={lvl.current} max={lvl.needed} size={96} label={`${pf.level} ${stats.level}: ${lvl.current} / ${lvl.needed} XP ${pf.toNext(stats.level + 1)}`}>
              <span className="block text-2xl font-semibold text-ink tabular-nums">{stats.level}</span>
              <span className="block text-[11px] text-ink-3">{pf.level.toLowerCase()}</span>
            </ProgressRing>
            <div className="min-w-0 text-sm">
              <p className="font-mono text-lg font-semibold text-violet tabular-nums">{formatNumber(locale, stats.xp)} XP</p>
              <p className="mt-0.5 text-ink-3">
                {formatNumber(locale, lvl.needed - lvl.current)} XP {pf.toNext(stats.level + 1)}
              </p>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-3">
            {[
              { icon: Flame, label: pf.streakNow, value: pf.days(stats.streakCurrent), tone: "text-warning" },
              { icon: Medal, label: pf.streakBest, value: pf.days(stats.streakBest), tone: "text-sky" },
            ].map(({ icon: Icon, label, value, tone }) => (
              <div key={label} className="rounded-control bg-sunken px-3 py-2.5">
                <dt className="flex items-center gap-1.5 text-xs text-ink-3">
                  <Icon className={`size-3.5 ${tone}`} aria-hidden />
                  {label}
                </dt>
                <dd className="mt-0.5 font-semibold text-ink tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

    </div>,
  );
}
