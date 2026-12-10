"use client";

import { House, LogOut, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Link from "@/components/ui/Link";
import { useAdmin } from "@/hooks/admin/useAdmin";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useI18n } from "@/hooks/i18n/useI18n";
import { formatDate, formatNumber } from "@/utils/format";
import { CourseRow } from "./CourseRow";

function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: ReactNode;
  note: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3.5 sm:px-5">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums text-ink">{value}</dd>
      <dd className="text-sm text-ink-3">{note}</dd>
    </div>
  );
}

/**
 * Админка (MVP): сводка, курсы со статусом черновик/опубликован, список пользователей.
 * Запросы идут, только если /auth/me вернул роль admin; права всё равно проверяет backend
 * (403 FORBIDDEN показывается как ошибка загрузки).
 */
export default function Admin() {
  const { t, locale } = useI18n();
  const ad = t.admin;
  const session = useSession();
  const logout = useLogout();
  const me = session.status === "ready" ? session.me : null;
  const isAdmin = me?.user.role === "admin";
  const state = useAdmin(isAdmin);

  const shell = (children: ReactNode) => (
    <AppShell
      title={t.meta.pages.admin}
      user={
        me && {
          name: me.user.name,
          email: me.user.email,
          avatar: me.profile.avatar,
          photo: me.profile.photoUrl,
          role: me.user.role,
        }
      }
      stats={me?.stats ?? null}
      courseId={
        state.status === "ready"
          ? (state.data.courses.find((c) => c.status === "published")?.id ??
            null)
          : null
      }
      onLogout={me ? logout : undefined}
    >
      {children}
    </AppShell>
  );

  if (me && !isAdmin) {
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{ad.forbiddenTitle}</p>
        <p className="mt-1.5 text-ink-2">{ad.forbiddenText}</p>
        <Link
          href="/dashboard"
          className={buttonClassName({ className: "mt-5" })}
        >
          <House className="size-4" aria-hidden />
          {ad.toDashboard}
        </Link>
      </Card>,
    );
  }

  if (session.status === "error" || state.status === "error") {
    const error =
      session.status === "error"
        ? session.error
        : state.status === "error"
          ? state.error
          : null;
    return shell(
      <Card variant="raised" padding="lg" className="max-w-lg">
        <p className="text-lg font-semibold text-ink">{ad.loadError}</p>
        <p className="mt-1.5 text-ink-2">{error?.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            icon={<RotateCw className="size-4" />}
            onClick={session.status === "error" ? session.retry : state.retry}
          >
            {t.actions.retry}
          </Button>
          <Button
            variant="secondary"
            icon={<LogOut className="size-4" />}
            onClick={logout}
          >
            {t.actions.logout}
          </Button>
        </div>
      </Card>,
    );
  }

  if (state.status !== "ready") {
    return shell(
      <div
        className="flex flex-col gap-6"
        aria-busy="true"
        aria-label={ad.loading}
      >
        <div className="h-28 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-48 animate-pulse rounded-card border border-line bg-surface" />
        <div className="h-72 animate-pulse rounded-card border border-line bg-surface" />
      </div>,
    );
  }

  const { overview, users, courses } = state.data;
  const num = (value: number) => formatNumber(locale, value);

  return shell(
    <div className="flex flex-col gap-8">
      <p className="max-w-2xl text-ink-2">{ad.lead}</p>

      <section aria-labelledby="overview-title">
        <h2 id="overview-title" className="sr-only">
          {ad.overview}
        </h2>
        <Card padding="none" className="overflow-hidden shadow-raise">
          <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4 [&>div]:bg-surface">
            <Stat
              label={ad.users}
              value={num(overview.users.total)}
              note={ad.usersNote(overview.users.admins)}
            />
            <Stat
              label={ad.newWeek}
              value={num(overview.users.newLast7Days)}
              note={ad.newWeekNote}
            />
            <Stat
              label={ad.activeToday}
              value={num(overview.users.activeToday)}
              note={ad.activeTodayNote}
            />
            <Stat
              label={ad.submissions}
              value={num(overview.submissions)}
              note={ad.submissionsNote(overview.lessons)}
            />
          </dl>
        </Card>
      </section>

      <section aria-labelledby="courses-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="courses-title" className="text-xl font-semibold text-ink">
            {ad.courses}
          </h2>
          <p className="text-sm text-ink-3">
            {ad.coursesCount(
              overview.courses.published,
              overview.courses.drafts,
            )}
          </p>
        </div>
        <p className="max-w-2xl text-sm text-ink-2">{ad.coursesLead}</p>
        <Card padding="none" className="overflow-hidden shadow-raise">
          <ul className="divide-y divide-line">
            {courses.map((course) => (
              <CourseRow
                key={course.id}
                course={course}
                onChanged={state.replaceCourse}
              />
            ))}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="users-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="users-title" className="text-xl font-semibold text-ink">
            {ad.usersTitle}
          </h2>
          <p className="text-sm text-ink-3">
            {ad.usersShown(users.length, overview.users.total)}
          </p>
        </div>
        <Card padding="none" className="overflow-x-auto shadow-raise">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-sunken text-ink-2">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium sm:px-5">
                  {ad.columns.name}
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  {ad.columns.role}
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">
                  {ad.columns.level}
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">
                  {ad.columns.xp}
                </th>
                <th scope="col" className="px-3 py-2.5 font-medium">
                  {ad.columns.lastActive}
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium sm:px-5">
                  {ad.columns.joined}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="max-w-[16rem] px-4 py-3 sm:px-5">
                    <p className="truncate font-medium text-ink">{user.name}</p>
                    <p className="truncate text-ink-3">{user.email}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={user.role === "admin" ? "violet" : "neutral"}>
                      {ad.role[user.role]}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink">
                    {user.level}
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums text-ink-2">
                    {num(user.xp)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-ink-2">
                    {user.lastActiveDate
                      ? formatDate(locale, `${user.lastActiveDate}T12:00:00Z`)
                      : ad.never}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-2 sm:px-5">
                    {formatDate(locale, user.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>
    </div>,
  );
}
