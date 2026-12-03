import { Lock, Play } from "lucide-react";
import { CheckMark } from "@/components/ui/CheckMark";
import { cn } from "@/utils/cn";
import { SectionHeading } from "./SectionHeading";

/**
 * Карта курса — модули и уроки из seed backend («JavaScript с нуля»). Состояния уроков здесь —
 * пример: так карта выглядит у ученика, который прошёл первый модуль.
 */

type LessonState = "done" | "current" | "locked";

const MODULES: { title: string; lessons: string[] }[] = [
  { title: "Переменные и типы", lessons: ["Первая программа", "let и const", "Типы данных"] },
  { title: "Условия", lessons: ["if и else", "Сравнения и логика", "else if"] },
  { title: "Циклы", lessons: ["Цикл for", "Цикл while", "break и continue"] },
  { title: "Функции и массивы", lessons: ["Функции", "Массивы", "Методы массивов"] },
];

const stateOf = (moduleIndex: number, lessonIndex: number): LessonState =>
  moduleIndex === 0 ? "done" : moduleIndex === 1 && lessonIndex === 0 ? "current" : "locked";

function Node({ state }: { state: LessonState }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative z-10 grid size-8 shrink-0 place-items-center rounded-[9px] border-2",
        state === "done" && "border-primary bg-primary text-on-primary",
        state === "current" && "border-violet bg-violet text-on-primary shadow-[0_3px_0_var(--c-violet-edge)] ring-4 ring-violet-soft",
        state === "locked" && "border-line-strong bg-surface text-ink-3",
      )}
    >
      {state === "done" && <CheckMark className="size-4" animated={false} />}
      {state === "current" && <Play className="size-3.5 translate-x-px" />}
      {state === "locked" && <Lock className="size-3.5" />}
    </span>
  );
}

const STATE_LABEL: Record<LessonState, string> = { done: "пройден", current: "текущий", locked: "закрыт" };

export function PathPreview() {
  return (
    <section aria-labelledby="path-title" id="path" className="scroll-mt-20 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading id="path-title" note="карта курса" title="4 модуля, 12 уроков — по порядку">
          Следующий урок открывается, когда пройден предыдущий. Карта показывает, где вы сейчас и что дальше.
        </SectionHeading>

        <ol className="relative mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          <span aria-hidden className="absolute top-[22px] right-[12%] left-[12%] hidden h-0.5 bg-line-strong lg:block" />
          {MODULES.map((module, moduleIndex) => (
            <li key={module.title} className="relative">
              <div className="relative z-10 mx-auto mb-4 flex w-fit items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-2.5 text-sm">
                <span className="font-mono text-xs text-ink-3">модуль {moduleIndex + 1}</span>
                <span className="font-medium text-ink">{module.title}</span>
              </div>
              <ol className="relative flex flex-col gap-3 rounded-card border border-line bg-paper-grid p-4">
                <span aria-hidden className="absolute top-8 bottom-8 left-[31px] w-0.5 bg-line-strong" />
                {module.lessons.map((lesson, lessonIndex) => {
                  const state = stateOf(moduleIndex, lessonIndex);
                  return (
                    <li key={lesson} className="flex items-center gap-3">
                      <Node state={state} />
                      <span className={cn("text-[15px]", state === "locked" ? "text-ink-3" : "font-medium text-ink")}>{lesson}</span>
                      <span className="sr-only">— {STATE_LABEL[state]}</span>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-2" aria-label="Обозначения">
          {(["done", "current", "locked"] as const).map((state) => (
            <li key={state} className="flex items-center gap-2">
              <span className="scale-75">
                <Node state={state} />
              </span>
              {state === "done" ? "Пройден" : state === "current" ? "Текущий урок" : "Откроется позже"}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
