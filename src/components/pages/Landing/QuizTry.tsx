"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";

const RIGHT = 1; // console.log(2 + "2") → "22"

/** «Попробуйте сами»: одно задание «Что выведет код?» прямо на лендинге, проверка сразу. */
export function QuizTry() {
  const { t } = useI18n();
  const q = t.landing.quiz;
  const [picked, setPicked] = useState<number | null>(null);
  const solved = picked === RIGHT;
  const mood = picked === null ? "thinking" : solved ? "cheer" : "oops";

  return (
    <section aria-labelledby="quiz-title" className="relative overflow-hidden border-t border-line">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)] opacity-50" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl rounded-panel border border-line bg-surface p-5 shadow-raise sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-primary">{q.kind}</p>
              <h2 id="quiz-title" className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                {q.title}
              </h2>
            </div>
            <CatMascot mood={mood} size={64} followPointer={false} outfit={solved ? "cap" : "none"} className="shrink-0" />
          </div>

          <pre className="mt-6 overflow-x-auto rounded-card bg-sunken px-4 py-3.5 font-mono text-sm leading-relaxed text-ink">
            <span className="text-ink-3">{q.comment}</span>
            {"\n"}console.log(2 + &quot;2&quot;);
          </pre>

          <div role="radiogroup" aria-label={q.group} className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {q.options.map((option, i) => {
              const chosen = picked === i;
              const right = chosen && i === RIGHT;
              const wrong = chosen && i !== RIGHT;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  disabled={solved && !chosen}
                  onClick={() => setPicked(i)}
                  className={cn(
                    "flex h-12 items-center justify-center gap-2 rounded-control border font-mono text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50",
                    right && "border-success bg-success-soft text-success",
                    wrong && "border-danger bg-danger-soft text-danger",
                    !chosen && "border-line bg-surface text-ink hover:border-primary/50 hover:bg-primary-soft/50",
                  )}
                >
                  {right && <Check className="size-4" aria-hidden />}
                  {wrong && <X className="size-4" aria-hidden />}
                  {option}
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="mt-5 flex min-h-12 flex-wrap items-center justify-between gap-3">
            <p className={cn("text-pretty", solved ? "text-success" : picked === null ? "text-ink-3" : "text-danger")}>
              {solved ? q.right : picked === null ? q.idle : q.wrong}
            </p>
            {solved && (
              <button
                type="button"
                onClick={() => setPicked(null)}
                className="inline-flex h-9 items-center gap-2 rounded-control border border-line px-3 text-sm font-medium text-ink-2 hover:bg-sunken hover:text-ink"
              >
                <RotateCcw className="size-4" aria-hidden />
                {q.again}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
