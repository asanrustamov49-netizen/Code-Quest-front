"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CheckMark } from "@/components/ui/CheckMark";
import { XpGain } from "@/components/ui/XpGain";
import { cn } from "@/utils/cn";

/**
 * Мини-задание прямо на лендинге (тип «что выведет код», как в курсе). Работает целиком в
 * браузере, к API не обращается — показывает, как выглядит проверка ответа в уроке.
 */

const OPTIONS = ["4", "22", "NaN", "Ошибка"] as const;
const CORRECT = "22";

export function HeroQuiz() {
  const [picked, setPicked] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const solved = picked === CORRECT;

  return (
    <Card variant="raised" padding="none" className="relative w-full max-w-md overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="text-sm font-medium text-ink">Попробуйте сами</span>
        <Badge tone="sky" className="whitespace-nowrap">Что выведет код?</Badge>
      </div>

      <pre className="bg-sunken px-5 py-4 font-mono text-[15px] leading-7 text-ink">
        <code>
          <span className="text-ink-3">{"// число + строка"}</span>
          {"\n"}console.log(<span className="text-primary">2</span> + <span className="text-violet">{'"2"'}</span>);
        </code>
      </pre>

      <div className="px-5 pt-4 pb-5">
        <div role="group" aria-label="Варианты ответа" className="grid grid-cols-2 gap-2.5">
          {OPTIONS.map((option) => {
            const isPicked = picked === option;
            const right = isPicked && option === CORRECT;
            const wrong = isPicked && option !== CORRECT;
            return (
              <button
                key={`${option}-${isPicked ? attempt : 0}`}
                type="button"
                disabled={solved}
                aria-pressed={isPicked}
                onClick={() => {
                  setPicked(option);
                  setAttempt((n) => n + 1);
                }}
                className={cn(
                  "relative flex h-12 items-center justify-center gap-2 rounded-control border font-mono text-[15px] transition-[transform,box-shadow,background-color] duration-100",
                  "active:translate-y-[2px] active:shadow-none disabled:cursor-default",
                  right && "border-success bg-success-soft text-success shadow-[0_2px_0_var(--c-success)]",
                  wrong && "animate-shake border-danger bg-danger-soft text-danger shadow-[0_2px_0_var(--c-danger)]",
                  !isPicked && "border-line-strong bg-surface text-ink shadow-[0_2px_0_var(--c-line-strong)] enabled:hover:bg-sunken disabled:opacity-50",
                )}
              >
                {right && <CheckMark className="size-4" />}
                {option}
                {right && <XpGain amount={10} />}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-4 min-h-[48px] text-sm">
          {solved ? (
            <div className="flex items-start justify-between gap-3">
              <p className="text-ink-2">
                Верно: если одно из слагаемых — строка, <code className="font-mono text-ink">+</code> склеивает строки. В курсе за такой ответ начисляется XP.
              </p>
              <button
                type="button"
                onClick={() => setPicked(null)}
                aria-label="Решить ещё раз"
                className="grid size-8 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink"
              >
                <RotateCcw className="size-4" aria-hidden />
              </button>
            </div>
          ) : picked ? (
            <p className="text-ink-2">
              Не совсем. Подсказка: <span className="font-mono text-violet">{'"2"'}</span> в кавычках — это строка, а не число.
            </p>
          ) : (
            <p className="text-ink-3">Выберите вариант — проверка сработает сразу.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
