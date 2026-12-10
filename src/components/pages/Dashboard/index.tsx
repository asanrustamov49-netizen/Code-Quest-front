"use client";

import { LogOut, RotateCw } from "lucide-react";
import { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ActivityCalendar } from "@/components/ui/ActivityCalendar";
import { Card } from "@/components/ui/Card";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useDashboard } from "@/hooks/dashboard/useDashboard";
import { useActivity } from "@/hooks/gamification/useActivity";
import type { Me } from "@/types/auth";
import { AchievementsCard } from "./AchievementsCard";
import { ContinueCard } from "./ContinueCard";
import { CourseProgressCard } from "./CourseProgressCard";
import { DailyGoalCard } from "./DailyGoalCard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { Greeting } from "./Greeting";
import { MentorCard } from "./MentorCard";
import { QuickActions } from "./QuickActions";
import { LevelCard, StreakCard } from "./StatCards";
import { useI18n } from "@/hooks/i18n/useI18n";

export default function Dashboard() {
  const { t } = useI18n();
  const session = useSession();
  const hasToken = useHasToken() === true;
  const dashboard = useDashboard(hasToken);
  const activity = useActivity(hasToken);
  const logout = useLogout();
  const [updatedMe, setUpdatedMe] = useState<Me | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const goalRef = useRef<HTMLDivElement>(null);

  if (session.status === "error" || (session.status === "ready" && dashboard.status === "error")) {
    const error = session.status === "error" ? session.error : dashboard.status === "error" ? dashboard.error : null;
    const retry = session.status === "error" ? session.retry : dashboard.retry;
    const me = session.status === "ready" ? (updatedMe ?? session.me) : null;
    return (
      <AppShell title={t.meta.pages.dashboard} user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }} stats={me?.stats ?? null} onLogout={logout}>
        <Card variant="raised" padding="lg" className="max-w-lg">
          <p className="text-lg font-semibold text-ink">{t.dashboard.loadError}</p>
          <p className="mt-1.5 text-ink-2">{error?.message}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button icon={<RotateCw className="size-4" />} onClick={retry}>
              {t.actions.retry}
            </Button>
            <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
              {t.actions.logout}
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  if (session.status === "loading" || dashboard.status !== "ready") {
    const me = session.status === "ready" ? session.me : null;
    return (
      <AppShell title={t.meta.pages.dashboard} user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }} stats={me?.stats ?? null} onLogout={me ? logout : undefined}>
        <DashboardSkeleton />
      </AppShell>
    );
  }

  const me = updatedMe ?? session.me;
  const { stats, achievements, projects, course, progress } = dashboard.data;
  const goal = me.profile.dailyGoalXp;
  const lessonsLeft = course ? course.lessonsCount - course.completedLessons : null;

  const editGoal = () => {
    setEditingGoal(true);
    goalRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <AppShell title={t.meta.pages.dashboard} user={{ name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }} stats={me.stats} courseId={course?.id ?? null} onLogout={logout}>
      <div className="flex flex-col gap-6 lg:gap-7">
        <Greeting name={me.user.name} todayXp={stats.todayXp} dailyGoalXp={goal} timeZone={me.profile.timezone} />

        {/* На телефоне главное действие — сразу после приветствия, показатели ниже. */}
        <div className="grid gap-4 max-md:order-2 md:grid-cols-3">
          <LevelCard stats={stats} />
          <StreakCard stats={stats} lastActiveDate={me.stats.lastActiveDate} timeZone={me.profile.timezone} />
          <DailyGoalCard
            ref={goalRef}
            todayXp={stats.todayXp}
            goal={goal}
            editing={editingGoal}
            onEditingChange={setEditingGoal}
            onUpdated={setUpdatedMe}
          />
        </div>

        <div className="max-md:order-1">
          <ContinueCard course={course} progress={progress} />
        </div>

        <div className="max-md:order-3">
          <ActivityCalendar state={activity} goal={goal} />
        </div>

        <div className="grid items-start gap-6 max-md:order-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-6">
            {course && <CourseProgressCard course={course} />}
            <MentorCard />
          </div>

          <aside className="grid min-w-0 items-start gap-6 md:grid-cols-2 xl:grid-cols-1" aria-label={t.dashboard.asideLabel}>
            <AchievementsCard achievements={achievements} />
            <QuickActions projects={projects} courseId={course?.id ?? null} lessonsLeft={lessonsLeft} onEditGoal={editGoal} />
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
