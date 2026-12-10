"use client";

import { Languages, LogOut, Palette, RotateCw, Target, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { Avatar } from "@/components/ui/Avatar";
import { Button, buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CatMascot } from "@/components/ui/CatMascot";
import Link from "@/components/ui/Link";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useProjects } from "@/hooks/projects/useProjects";
import { useScrollSpy } from "@/hooks/ui/useScrollSpy";
import type { Me } from "@/types/auth";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";
import { AppearancePanel } from "./AppearancePanel";
import { LearningSettings } from "./LearningSettings";

const SECTIONS = [
  { id: "appearance", icon: Palette },
  { id: "learning", icon: Target },
  { id: "language", icon: Languages },
  { id: "account", icon: UserRound },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];
const IDS = SECTIONS.map((s) => s.id);

function Section({ id, title, note, icon, children }: { id: SectionId; title: string; note: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card id={id} variant="raised" padding="lg" className="flex scroll-mt-24 flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-control bg-[image:var(--g-brand)] text-white shadow-[0_8px_18px_-10px_var(--c-primary)]">{icon}</span>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <p className="mt-0.5 text-sm text-ink-3">{note}</p>
        </div>
      </div>
      {children}
    </Card>
  );
}

/** Настройки: оформление (с живым превью), обучение, язык и аккаунт; слева — меню разделов. */
export default function Settings() {
  const { t, locale } = useI18n();
  const st = t.settings;
  const pf = t.profile;
  const session = useSession();
  const projects = useProjects(useHasToken() === true);
  const logout = useLogout();
  const [updatedMe, setUpdatedMe] = useState<Me | null>(null);
  const me = session.status === "ready" ? (updatedMe ?? session.me) : null;
  const active = useScrollSpy(IDS, !!me);

  const shell = (children: ReactNode) => (
    <AppShell
      title={t.meta.pages.settings}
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
        <Button className="mt-5" icon={<RotateCw className="size-4" />} onClick={session.retry}>
          {t.actions.retry}
        </Button>
      </Card>,
    );
  }

  if (!me) {
    return shell(
      <div className="grid w-full max-w-[1440px] gap-6 lg:grid-cols-[220px_minmax(0,1fr)]" aria-busy="true" aria-label={pf.loading}>
        <div className="hidden h-48 animate-pulse rounded-card bg-line/60 lg:block" />
        <div className="flex flex-col gap-6">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-card border border-line bg-surface" />
          ))}
        </div>
      </div>,
    );
  }

  const { user, profile } = me;

  return shell(
    <div className="flex w-full max-w-[1440px] flex-col gap-6">
      <header className="relative overflow-hidden rounded-card border border-line bg-surface px-5 py-5 shadow-raise sm:px-7">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)]" />
        <div className="relative flex items-center gap-4">
          <CatMascot mood="happy" size={56} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-semibold text-ink sm:text-[1.75rem]">{t.meta.pages.settings}</h2>
            <p className="mt-1 text-ink-2">{st.subtitle}</p>
          </div>
          <div className="hidden shrink-0 sm:block">
            <Link href="/profile" className={buttonClassName({ variant: "secondary", size: "sm" })}>
              <Avatar name={user.name} avatar={profile.avatar} photo={profile.photoUrl} size="sm" className="-ml-1.5 size-6" />
              {st.openProfile}
            </Link>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label={st.nav} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-1 overflow-x-auto rounded-card border border-line bg-surface p-1.5 lg:flex-col lg:overflow-visible">
            {SECTIONS.map(({ id, icon: Icon }) => {
              const on = active === id;
              return (
                <li key={id} className="shrink-0">
                  <a
                    href={`#${id}`}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "relative flex h-10 items-center gap-2.5 rounded-control px-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      on ? "bg-primary-soft font-medium text-primary" : "text-ink-2 hover:bg-sunken hover:text-ink",
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden />
                    {st.sections[id]}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <Section id="appearance" title={st.sections.appearance} note={st.notes.appearance} icon={<Palette className="size-5" aria-hidden />}>
            <AppearancePanel />
          </Section>

          <Section id="learning" title={st.sections.learning} note={st.notes.learning} icon={<Target className="size-5" aria-hidden />}>
            <LearningSettings profile={profile} onUpdated={setUpdatedMe} />
          </Section>

          <Section id="language" title={st.sections.language} note={st.notes.language} icon={<Languages className="size-5" aria-hidden />}>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper px-4 py-3">
              <p className="text-sm font-medium text-ink">{pf.language}</p>
              <LocaleSwitcher saveToProfile />
            </div>
          </Section>

          <Section id="account" title={st.sections.account} note={st.notes.account} icon={<UserRound className="size-5" aria-hidden />}>
            <div className="flex items-center gap-3 rounded-card border border-line bg-paper px-4 py-3">
              <Avatar name={user.name} avatar={profile.avatar} photo={profile.photoUrl} size="md" />
              <dl className="min-w-0 flex-1 text-sm">
                <dt className="sr-only">Email</dt>
                <dd className="truncate font-medium text-ink">{user.email}</dd>
                <dt className="sr-only">{pf.since}</dt>
                <dd className="text-ink-3">
                  {pf.since} {pf.sinceDate(formatDate(locale, user.createdAt))}
                </dd>
              </dl>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/profile" className={buttonClassName({ variant: "secondary" })}>
                <UserRound className="size-4" aria-hidden />
                {st.openProfile}
              </Link>
              <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={logout}>
                {t.actions.logoutAccount}
              </Button>
            </div>
          </Section>
        </div>
      </div>
    </div>,
  );
}
