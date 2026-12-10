"use client";

import { ChevronRight, RotateCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { Button, buttonClassName } from "@/components/ui/Button";
import { CatMascot } from "@/components/ui/CatMascot";
import { CheckMark } from "@/components/ui/CheckMark";
import type { ProjectsState } from "@/hooks/projects/useProjects";
import { formatDate } from "@/utils/format";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Портфолио: сданные мини-проекты (ТЗ 3.8). */
export function CompletedProjects({ state, onRetry }: { state: ProjectsState; onRetry: () => void }) {
  const { t, locale } = useI18n();
  if (state.status === "loading") {
    return <div className="h-16 animate-pulse rounded-control bg-sunken" aria-busy="true" aria-label={t.projects.loading} />;
  }

  if (state.status === "error") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-danger">
          {state.error.message}
        </p>
        <Button variant="secondary" size="sm" icon={<RotateCw className="size-4" />} onClick={onRetry}>
          {t.actions.retry}
        </Button>
      </div>
    );
  }

  const done = state.data.projects.filter((p) => p.status === "completed");
  if (done.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-control border border-dashed border-line px-4 py-6 text-center sm:flex-row sm:text-left">
        <CatMascot mood="sleep" size={56} followPointer={false} className="shrink-0" />
        <p className="min-w-0 flex-1 text-ink-2">{t.profile.noProjects}</p>
        <Link href="/projects" className={buttonClassName({ variant: "secondary", size: "sm" })}>
          {t.projects.title}
        </Link>
      </div>
    );
  }

  return (
    <ul className="-mx-2 flex flex-col">
      {done.map((p) => (
        <li key={p.id}>
          <Link href={`/projects/${p.id}`} className="group flex items-center gap-3 rounded-control px-2 py-2.5 hover:bg-sunken">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success text-on-primary" aria-hidden>
              <CheckMark className="size-4" animated={false} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-ink">{p.title}</span>
              <span className="block text-sm text-ink-3">{p.completedAt ? t.projects.submittedOn(formatDate(locale, p.completedAt)) : t.projects.submitted}</span>
            </span>
            <span className="font-mono text-xs text-violet">+{p.xpReward} XP</span>
            <ChevronRight className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
