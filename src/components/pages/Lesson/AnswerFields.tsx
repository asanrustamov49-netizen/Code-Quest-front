"use client";

import { useId } from "react";
import { cn } from "@/utils/cn";
import { CodeBlock, highlight, Inline } from "./Markdown";
import { useI18n } from "@/hooks/i18n/useI18n";

export type Verdict = "passed" | "failed" | null;

const LETTERS = "ABCDEFGHIJ";

/** Варианты ответа — настоящая группа radio: стрелки, Tab и пробел работают как у браузера. */
export function ChoiceField({
  name,
  choices,
  code,
  value,
  verdict,
  onChange,
}: {
  name: string;
  choices: string[];
  code: boolean;
  value: number | null;
  verdict: Verdict;
  onChange: (index: number) => void;
}) {
  const { t } = useI18n();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="sr-only">{t.lesson.options}</legend>
      {choices.map((choice, index) => {
        const checked = value === index;
        return (
          <label
            key={index}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-3 rounded-control border px-3 py-2.5 transition-colors",
              "has-focus-visible:border-primary has-focus-visible:ring-3 has-focus-visible:ring-primary-soft",
              !checked && "border-line-strong bg-surface hover:border-primary hover:bg-sunken",
              checked && verdict === null && "border-primary bg-primary-soft",
              checked && verdict === "passed" && "border-success bg-success-soft",
              checked && verdict === "failed" && "border-danger bg-danger-soft",
            )}
          >
            <input
              type="radio"
              name={name}
              value={index}
              checked={checked}
              onChange={() => onChange(index)}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-md border font-mono text-xs font-medium",
                !checked && "border-line-strong text-ink-3",
                checked && "border-transparent text-on-primary",
                checked && (verdict === "passed" ? "bg-success" : verdict === "failed" ? "bg-danger" : "bg-primary"),
              )}
            >
              {LETTERS[index] ?? index + 1}
            </span>
            <span className={cn("min-w-0 break-words text-ink", code && "font-mono text-[15px]")}>
              {code ? choice : <Inline text={choice} />}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

/** Код с пропусками `___`: на месте каждого — поле ввода, значения уходят по порядку. */
export function FillBlankField({
  code,
  values,
  verdict,
  onChange,
}: {
  code: string;
  values: string[];
  verdict: Verdict;
  onChange: (values: string[]) => void;
}) {
  const { t } = useI18n();
  const parts = code.split("___");
  return (
    <figure className="overflow-hidden rounded-control border border-line bg-sunken">
      <figcaption className="border-b border-line px-3.5 py-1.5 font-mono text-xs text-ink-3">
        {t.lesson.fillBlank(parts.length - 1)}
      </figcaption>
      <pre className="overflow-x-auto px-3.5 py-3 font-mono text-sm leading-8 text-ink">
        <code>
          {parts.map((part, i) => (
            <span key={i}>
              {highlight(part)}
              {i < parts.length - 1 && (
                <input
                  type="text"
                  value={values[i] ?? ""}
                  onChange={(event) => onChange(values.map((v, j) => (j === i ? event.target.value : v)))}
                  aria-label={t.lesson.gap(parts.length > 2 ? i + 1 : null)}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={200}
                  style={{ width: `${Math.max(5, (values[i] ?? "").length + 2)}ch` }}
                  className={cn(
                    "mx-0.5 h-8 rounded-md border-[1.5px] bg-surface px-1.5 text-center font-mono text-sm text-ink",
                    "focus:outline-none focus:ring-3 focus:ring-primary-soft",
                    verdict === "passed" ? "border-success" : verdict === "failed" ? "border-danger" : "border-primary",
                  )}
                />
              )}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

/** Программа и поле для её вывода: каждая строка вывода — с новой строки. */
export function OutputField({
  code,
  value,
  verdict,
  onChange,
}: {
  code: string;
  value: string;
  verdict: Verdict;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <CodeBlock code={code} label={t.lesson.program} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {t.lesson.outputQuestion}
        </label>
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={Math.min(8, Math.max(3, code.split("\n").length))}
          maxLength={10000}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={t.lesson.outputPlaceholder}
          className={cn(
            "resize-y rounded-control border bg-surface px-3.5 py-2.5 font-mono text-sm leading-6 text-ink placeholder:font-sans placeholder:text-ink-3",
            "focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary-soft",
            verdict === "passed" ? "border-success" : verdict === "failed" ? "border-danger" : "border-line-strong",
          )}
        />
      </div>
    </div>
  );
}
