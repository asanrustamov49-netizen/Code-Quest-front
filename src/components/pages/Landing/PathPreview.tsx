"use client";

import { Flag, Lock, Play } from "lucide-react";
import { CheckMark } from "@/components/ui/CheckMark";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";
import { SectionHeading } from "./SectionHeading";

/**
 * Маршрут курса — модули и уроки из seed backend («JavaScript с нуля»), названия — из словаря.
 * Состояния — пример: так маршрут выглядит у ученика, который прошёл первый модуль.
 */

type LessonState = "done" | "current" | "locked";

const moduleState = (index: number): LessonState => (index === 0 ? "done" : index === 1 ? "current" : "locked");
const stateOf = (moduleIndex: number, lessonIndex: number): LessonState =>
  moduleIndex === 0 ? "done" : moduleIndex === 1 && lessonIndex === 0 ? "current" : "locked";

function Node({ state, size = "md" }: { state: LessonState; size?: "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative z-10 grid shrink-0 place-items-center rounded-full border-2",
        size === "lg" ? "size-11" : "size-8",
        state === "done" && "border-primary bg-primary text-on-primary",
        state === "current" && "border-sky bg-surface text-sky shadow-[0_0_0_5px_var(--c-glow)]",
        state === "locked" && "border-line-strong bg-surface text-ink-3",
      )}
    >
      {state === "done" && <CheckMark className={size === "lg" ? "size-5" : "size-4"} animated={false} />}
      {state === "current" && <Play className="size-3.5 translate-x-px fill-current" />}
      {state === "locked" && <Lock className="size-3.5" />}
    </span>
  );
}

export function PathPreview() {
  const { t } = useI18n();
  const p = t.landing.path;
  const last = p.modules.length - 1;

  return (
    <section aria-labelledby="path-title" id="path" className="scroll-mt-20 border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading id="path-title" title={p.title}>
          {p.text}
        </SectionHeading>

        <ol className="relative mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {p.modules.map((module, moduleIndex) => {
            const ms = moduleState(moduleIndex);
            return (
              <li key={moduleIndex} className="relative min-w-0">
                {/* Веха модуля на общей линии маршрута (на lg — горизонтальной) */}
                <div className="relative mb-5 flex items-center gap-3">
                  {moduleIndex < last && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-1/2 left-11 hidden h-0.5 w-[calc(100%-2.75rem+1.25rem)] -translate-y-1/2 lg:block",
                        ms === "done" ? "bg-primary" : "bg-[repeating-linear-gradient(90deg,var(--c-line-strong)_0_3px,transparent_3px_10px)]",
                      )}
                    />
                  )}
                  <Node state={ms} size="lg" />
                  <span className="relative z-10 min-w-0 bg-paper pr-2">
                    <span className="block text-xs text-ink-3">{p.module(moduleIndex + 1)}</span>
                    <span className="block font-semibold text-ink">{module.title}</span>
                  </span>
                  {moduleIndex === last && <Flag aria-hidden className="relative z-10 ml-auto size-5 shrink-0 text-violet" />}
                </div>
                <ol
                  className={cn(
                    "relative flex flex-col gap-3 rounded-card border bg-surface p-4",
                    ms === "current" ? "border-sky shadow-glow" : "border-line shadow-raise",
                  )}
                >
                  <span aria-hidden className="absolute top-8 bottom-8 left-[31px] w-0.5 bg-line" />
                  {module.lessons.map((lesson, lessonIndex) => {
                    const state = stateOf(moduleIndex, lessonIndex);
                    return (
                      <li key={lesson} className="flex min-w-0 items-center gap-3">
                        <Node state={state} />
                        <span className={cn("min-w-0 text-[15px] [overflow-wrap:anywhere]", state === "locked" ? "text-ink-3" : "font-medium text-ink")}>{lesson}</span>
                        <span className="sr-only">({p.state[state]})</span>
                      </li>
                    );
                  })}
                </ol>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
