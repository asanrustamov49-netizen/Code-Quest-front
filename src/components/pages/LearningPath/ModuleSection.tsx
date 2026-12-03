import { FolderKanban, Lock, Play } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CheckMark } from "@/components/ui/CheckMark";
import type { CourseModule, LessonStatus } from "@/types/course";
import type { Project, ProjectStatus } from "@/types/project";
import { cn } from "@/utils/cn";

const LESSON_LABEL: Record<LessonStatus, string> = { completed: "пройден", current: "доступен", locked: "закрыт" };

const PROJECT_LABEL: Record<ProjectStatus, { text: string; tone: "neutral" | "primary" | "warning" | "success" }> = {
  locked: { text: "закрыт", tone: "neutral" },
  available: { text: "доступен", tone: "primary" },
  in_progress: { text: "в работе", tone: "warning" },
  completed: { text: "сдан", tone: "success" },
};

type Props = {
  courseModule: CourseModule;
  index: number;
  nextLessonId: number | null;
  lastLessonId: number | null;
  projects: Project[];
};

function moduleState(m: CourseModule): "done" | "open" | "locked" {
  if (m.lessons.length > 0 && m.lessons.every((l) => l.status === "completed")) return "done";
  if (m.lessons.some((l) => l.status !== "locked")) return "open";
  return "locked";
}

export function ModuleSection({ courseModule: m, index, nextLessonId, lastLessonId, projects }: Props) {
  const state = moduleState(m);
  const done = m.lessons.filter((l) => l.status === "completed").length;

  return (
    <section aria-labelledby={`module-${m.id}`} className="rounded-card border border-line bg-surface shadow-[0_3px_0_var(--c-line)]">
      <header className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line p-4 sm:p-5">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-control border-[1.5px] font-mono text-sm font-medium",
            state === "done" && "border-success bg-success-soft text-success",
            state === "open" && "border-primary bg-primary-soft text-primary",
            state === "locked" && "border-line-strong bg-sunken text-ink-3",
          )}
          aria-hidden
        >
          {state === "done" ? <CheckMark className="size-5" animated={false} /> : String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-ink-3">модуль {index + 1}</p>
          <h3 id={`module-${m.id}`} className={cn("text-lg font-semibold", state === "locked" ? "text-ink-2" : "text-ink")}>
            {m.title}
          </h3>
          {m.description && <p className="mt-0.5 text-sm text-ink-2">{m.description}</p>}
        </div>
        <div className="ml-14 flex basis-full items-center gap-2 sm:ml-0 sm:basis-auto">
          <span className="font-mono text-sm tabular-nums text-ink-3">
            {done}/{m.lessons.length}
          </span>
          <Badge tone={state === "done" ? "success" : state === "open" ? "primary" : "neutral"}>
            {state === "done" ? "пройден" : state === "open" ? "открыт" : "закрыт"}
          </Badge>
        </div>
      </header>

      {m.lessons.length === 0 ? (
        <p className="p-4 text-sm text-ink-3 sm:p-5">В модуле пока нет уроков.</p>
      ) : (
        <ol className="relative px-4 py-2 sm:px-5" aria-label={`Уроки модуля «${m.title}»`}>
          {m.lessons.map((lesson, i) => {
            const isNext = lesson.id === nextLessonId;
            const last = i === m.lessons.length - 1;
            return (
              <li key={lesson.id} className="relative flex gap-3 py-2">
                {!last && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-10 bottom-[-0.5rem] left-[15px] w-0.5",
                      lesson.status === "completed" ? "bg-success/50" : "bg-[repeating-linear-gradient(to_bottom,var(--c-line-strong)_0_4px,transparent_4px_8px)]",
                    )}
                  />
                )}
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2",
                    lesson.status === "completed" && "border-success bg-success text-on-primary",
                    lesson.status === "current" && "border-primary bg-surface text-primary",
                    lesson.status === "locked" && "border-line-strong bg-sunken text-ink-3",
                    isNext && "ring-4 ring-primary-soft",
                  )}
                >
                  {lesson.status === "completed" ? (
                    <CheckMark className="size-4" animated={false} />
                  ) : lesson.status === "current" ? (
                    <Play className="size-3.5 translate-x-px fill-current" />
                  ) : (
                    <Lock className="size-3.5" />
                  )}
                </span>
                <div
                  className={cn(
                    "flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded-control px-3 py-1.5",
                    isNext && "bg-primary-soft",
                  )}
                >
                  <p className={cn("min-w-0 flex-1 basis-48", lesson.status === "locked" ? "text-ink-3" : "text-ink", isNext && "font-medium")}>
                    <span className="mr-1.5 font-mono text-sm text-ink-3">
                      {index + 1}.{lesson.position}
                    </span>
                    {lesson.title}
                  </p>
                  <div className="flex items-center gap-2">
                    {isNext && (
                      <Badge tone="primary" className="bg-surface">
                        {lastLessonId === lesson.id ? "вы здесь" : "следующий"}
                      </Badge>
                    )}
                    <span className="font-mono text-xs text-violet">+{lesson.xpReward} XP</span>
                    <span className="text-xs text-ink-3 sm:w-16 sm:text-right">{LESSON_LABEL[lesson.status]}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {projects.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-dashed border-line-strong p-4 sm:p-5" aria-label="Мини-проекты после модуля">
          {projects.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-violet-soft text-violet" aria-hidden>
                <FolderKanban className="size-4" />
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="text-sm text-ink">
                  <span className="text-ink-3">Мини-проект · </span>
                  <span className="font-medium">{p.title}</span>
                </p>
                <p className="text-xs text-ink-3">
                  {p.status === "locked" ? "Откроется после этого модуля" : "Страница проекта — скоро"}
                </p>
              </div>
              <div className="ml-11 flex items-center gap-2 sm:ml-0">
                <span className="font-mono text-xs text-violet">+{p.xpReward} XP</span>
                <Badge tone={PROJECT_LABEL[p.status].tone}>{PROJECT_LABEL[p.status].text}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
