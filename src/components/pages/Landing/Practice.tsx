"use client";

import { Bug, Check, CircleHelp, Code2, ListChecks, PenLine, Terminal, X } from "lucide-react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";
import { SectionHeading } from "./SectionHeading";

const ICONS = [ListChecks, PenLine, Terminal, CircleHelp, Code2, Bug];

/** Шесть типов заданий и пример того, как выглядит проверка кода тестами. */
export function Practice() {
  const { t } = useI18n();
  const p = t.landing.practice;
  const tests = [
    { call: "greet(\"Ali\")", value: "\"Hello, Ali!\"", ok: true },
    { call: "greet(\"Mira\")", value: "\"Hello, Mira!\"", ok: true },
    { call: "greet(\"\")", value: "\"Hello, guest!\"", got: "\"Hello, !\"", ok: false },
  ];
  return (
    <section aria-labelledby="practice-title" id="practice" className="scroll-mt-20 border-t border-line bg-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center">
        <div>
          <SectionHeading id="practice-title" title={p.title}>
            {p.text}
          </SectionHeading>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {p.types.map((type, i) => {
              const Icon = ICONS[i];
              return (
                <li key={type.title} className="flex gap-3 rounded-card border border-line bg-surface p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-control bg-primary-soft text-primary">
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{type.title}</h3>
                    <p className="mt-0.5 text-sm text-ink-2">{type.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <figure className="rounded-panel border border-line bg-surface p-5 shadow-raise sm:p-6">
          <figcaption className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-ink-2">{p.example}</span>
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning tabular-nums">{p.passed(2, 3)}</span>
          </figcaption>
          <ul className="mt-4 flex flex-col gap-2">
            {tests.map((test) => (
              <li key={test.call} className={cn("rounded-control border px-3 py-2.5", test.ok ? "border-line" : "border-danger/40 bg-danger-soft/50")}>
                <div className="flex items-center gap-2.5">
                  <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", test.ok ? "bg-success text-on-primary" : "bg-danger text-on-primary")}>
                    {test.ok ? <Check className="size-3" aria-hidden /> : <X className="size-3" aria-hidden />}
                  </span>
                  <code className="font-mono text-sm text-ink">{test.call}</code>
                  <span className={cn("ml-auto text-xs", test.ok ? "text-success" : "text-danger")}>{test.ok ? p.ok : p.fail}</span>
                </div>
                {!test.ok && (
                  <p className="mt-1.5 pl-7 font-mono text-xs text-ink-2">
                    {p.expected(test.value)} · {p.actual(test.got ?? "")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}
