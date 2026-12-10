"use client";

import { CircleAlert, Clock, EyeOff, Terminal, X } from "lucide-react";
import { CheckMark } from "@/components/ui/CheckMark";
import type { ExerciseTest, SubmitResult, TestResult } from "@/types/lesson";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Значение теста так, как его написали бы в JS: строки в кавычках, `undefined` — словом. */
export function formatValue(value: unknown): string {
  if (value === undefined) return "undefined";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

const sameText = (a: string, b: string) => a.trim().replace(/[.!]+$/, "").toLowerCase() === b.toLowerCase();

const STATUS = {
  passed: { tone: "text-success", box: "border-success/40 bg-success-soft", icon: <CheckMark className="size-5" /> },
  failed: { tone: "text-danger", box: "border-danger/40 bg-danger-soft", icon: <X className="size-5" aria-hidden /> },
  error: { tone: "text-danger", box: "border-danger/40 bg-danger-soft", icon: <CircleAlert className="size-5" aria-hidden /> },
  timeout: { tone: "text-warning", box: "border-warning/40 bg-warning-soft", icon: <Clock className="size-5" aria-hidden /> },
} as const;

/** Итог проверки: статус и сообщение backend, тесты ✅/❌ с ожидаемым и полученным, вывод консоли. */
export function TestResults({ result }: { result: Pick<SubmitResult, "status" | "feedback" | "tests" | "output"> }) {
  const c = useI18n().t.lesson.code;
  const status = STATUS[result.status];
  const tests = result.tests ?? [];
  const passedCount = tests.filter((t) => t.passed).length;

  return (
    <div className="flex flex-col gap-3">
      <div className={cn("flex items-start gap-3 rounded-control border px-3.5 py-3", status.box)}>
        <span className={cn("mt-px shrink-0", status.tone)}>{status.icon}</span>
        <div className="min-w-0 flex-1">
          <p className={cn("font-medium", status.tone)}>{c.status[result.status]}</p>
          {!sameText(result.feedback, c.status[result.status]) && (
            <p className={cn("mt-0.5 break-words text-sm text-ink-2", result.status === "error" && "font-mono")}>{result.feedback}</p>
          )}
        </div>
        {tests.length > 0 && (
          <span className="shrink-0 font-mono text-sm tabular-nums text-ink-2">
            {passedCount}/{tests.length}
          </span>
        )}
      </div>

      {tests.length > 0 && (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-control border border-line" aria-label={c.results}>
          {tests.map((test, i) => (
            <TestRow key={`${test.name}-${i}`} test={test} ran={result.status === "passed" || result.status === "failed"} />
          ))}
        </ul>
      )}

      {result.output && (
        <figure className="overflow-hidden rounded-control border border-line bg-sunken">
          <figcaption className="flex items-center gap-1.5 border-b border-line px-3.5 py-1.5 font-mono text-xs text-ink-3">
            <Terminal className="size-3.5" aria-hidden />
            {c.console}
          </figcaption>
          <pre className="max-h-48 overflow-auto px-3.5 py-2.5 font-mono text-sm leading-6 whitespace-pre-wrap text-ink">{result.output}</pre>
        </figure>
      )}
    </div>
  );
}

/** `ran: false` — код упал или не уложился во время: тесты не вычислялись, ожидаемое и полученное не показываем. */
function TestRow({ test, ran }: { test: TestResult; ran: boolean }) {
  const c = useI18n().t.lesson.code;
  return (
    <li className="flex gap-3 px-3.5 py-2.5">
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
          test.passed ? "bg-success text-on-primary" : "bg-danger text-on-primary",
        )}
      >
        {test.passed ? <CheckMark className="size-3" animated={false} /> : <X className="size-3" strokeWidth={3} aria-hidden />}
        <span className="sr-only">{test.passed ? c.passed : c.failed}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm text-ink">
          {test.hidden && <EyeOff className="size-3.5 text-ink-3" aria-hidden />}
          {test.name}
        </p>
        {ran && !test.hidden && !test.passed && (
          <dl className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-0.5 font-mono text-xs">
            <dt className="text-ink-3">{c.expected}</dt>
            <dd className="break-all text-ink">{formatValue(test.expected)}</dd>
            {test.error ? (
              <>
                <dt className="text-ink-3">{c.error}</dt>
                <dd className="break-all text-danger">{test.error}</dd>
              </>
            ) : (
              <>
                <dt className="text-ink-3">{c.actual}</dt>
                <dd className="break-all text-danger">{"actual" in test ? formatValue(test.actual) : "undefined"}</dd>
              </>
            )}
          </dl>
        )}
        {ran && test.hidden && !test.passed && <p className="mt-0.5 text-xs text-ink-3">{c.hiddenFailed}</p>}
      </div>
    </li>
  );
}

/** Открытые тесты до первой проверки: что будет вызвано и что ожидается. */
/** `hiddenNote` — напомнить про скрытые тесты (у мини-проектов их нет). */
export function OpenTests({ tests, hiddenNote = true }: { tests: ExerciseTest[]; hiddenNote?: boolean }) {
  const c = useI18n().t.lesson.code;
  return (
    <div>
      <p className="text-sm font-medium text-ink">{c.byTests}</p>
      <ul className="mt-2 flex flex-col divide-y divide-line rounded-control border border-line">
        {tests.map((test) => (
          <li key={test.name} className="flex flex-col gap-0.5 px-3.5 py-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="min-w-0 flex-1 text-sm text-ink-2">{test.name}</span>
            <code className="min-w-0 break-all font-mono text-xs text-ink">
              {test.call} <span className="text-ink-3">→</span> {formatValue(test.expected)}
            </code>
          </li>
        ))}
      </ul>
      {hiddenNote && <p className="mt-1.5 text-xs text-ink-3">{c.hiddenNote}</p>}
    </div>
  );
}
