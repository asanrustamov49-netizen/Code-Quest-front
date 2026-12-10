"use client";

import { ChevronRight, FolderKanban, Lock } from "lucide-react";
import Link from "@/components/ui/Link";
import { ProjectStatusBadge } from "@/components/pages/Projects/labels";
import { CheckMark } from "@/components/ui/CheckMark";
import type { CourseModule } from "@/types/course";
import type { Project } from "@/types/project";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";
import { LessonPath } from "./LessonPath";


type Props = {
  courseModule: CourseModule;
  index: number;
  nextLessonId: number | null;
  catLessonId: number | null;
  courseDone: boolean;
  fresh: boolean;
  projects: Project[];
};

function moduleState(m: CourseModule): "done" | "open" | "locked" {
  if (m.lessons.length > 0 && m.lessons.every((l) => l.status === "completed")) return "done";
  if (m.lessons.some((l) => l.status !== "locked")) return "open";
  return "locked";
}

export function ModuleSection({ courseModule: m, index, nextLessonId, catLessonId, courseDone, fresh, projects }: Props) {
  const { t } = useI18n();
  const c = t.course;
  const state = moduleState(m);
  const done = m.lessons.filter((l) => l.status === "completed").length;

  return (
    <section
      aria-labelledby={`module-${m.id}`}
      className={cn(
        "relative rounded-card border bg-surface",
        state === "open" ? "border-sky/70 shadow-raise" : state === "done" ? "border-line shadow-raise" : "border-dashed border-line-strong",
      )}
    >
      <header className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line p-4 sm:p-5">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full border-2 text-base font-semibold tabular-nums",
            state === "done" && "border-primary bg-primary text-on-primary",
            state === "open" && "border-sky bg-surface text-sky shadow-[0_0_0_5px_var(--c-glow)]",
            state === "locked" && "border-line-strong bg-sunken text-ink-3",
          )}
          aria-hidden
        >
          {state === "done" ? <CheckMark className="size-5" animated={false} /> : state === "locked" ? <Lock className="size-4" /> : index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-3">{c.module(index + 1)}</p>
          <h3 id={`module-${m.id}`} className={cn("text-lg font-semibold", state === "locked" ? "text-ink-2" : "text-ink")}>
            {m.title}
          </h3>
          {m.description && <p className="mt-0.5 text-sm text-ink-2">{m.description}</p>}
        </div>
        <div className="ml-14 flex basis-full items-center gap-2 sm:ml-0 sm:basis-auto">
          <span className="font-mono text-sm tabular-nums text-ink-3">
            {done}/{m.lessons.length}
          </span>
          <span className="sr-only">{state === "done" ? t.status.completed : state === "open" ? t.status.open : t.status.locked}</span>
        </div>
      </header>

      {m.lessons.length === 0 ? (
        <p className="p-4 text-sm text-ink-3 sm:p-5">{c.noLessons}</p>
      ) : (
        <div className="px-4 pt-12 pb-4 sm:px-5" aria-label={t.dashboard.progress.moduleLabel(m.title)} role="group">
          <LessonPath
            lessons={m.lessons}
            moduleIndex={index}
            nextLessonId={nextLessonId}
            catLessonId={catLessonId}
            courseDone={courseDone}
            fresh={fresh}
          />
        </div>
      )}

      {projects.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-dashed border-line-strong p-4 sm:p-5" aria-label={c.projectsAfter}>
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/projects/${p.id}`}
                className="group -mx-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-control px-2 py-1.5 transition-colors hover:bg-sunken"
              >
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-violet-soft text-violet" aria-hidden>
                <FolderKanban className="size-4" />
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm text-ink">
                  <span className="text-ink-3">{c.miniProject}</span>
                  <span className="font-medium">{p.title}</span>
                </p>
                <p className="text-xs text-ink-3">
                  {p.status === "locked"
                    ? c.projectLocked
                    : p.status === "completed"
                      ? c.projectDone
                      : c.projectOpen}
                </p>
              </div>
              <div className="ml-11 flex items-center gap-2 sm:ml-0">
                <span className="font-mono text-xs text-violet">+{p.xpReward} XP</span>
                <ProjectStatusBadge status={p.status} />
                <ChevronRight className="hidden size-4 text-ink-3 transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden />
              </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
