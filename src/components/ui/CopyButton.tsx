"use client";

import { Check, Copy, X } from "lucide-react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useCopy } from "@/hooks/ui/useCopy";
import { cn } from "@/utils/cn";

/**
 * Кнопка «Копировать». `variant="icon"` — квадратная иконка (подпись — в aria-label и всплывающей подсказке),
 * `"text"` — иконка с подписью. Состояние «Скопировано» / «Не удалось» объявляет скринридер.
 */
export function CopyButton({ text, label, variant = "icon", className }: { text: string; label?: string; variant?: "icon" | "text"; className?: string }) {
  const { t } = useI18n();
  const c = t.copy;
  const { state, copy } = useCopy();
  const caption = state === "done" ? c.done : state === "failed" ? c.failed : (label ?? c.label);
  const Icon = state === "done" ? Check : state === "failed" ? X : Copy;

  return (
    <button
      type="button"
      onClick={() => void copy(text)}
      disabled={state === "copying"}
      aria-label={caption}
      title={variant === "icon" ? caption : undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-control text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60",
        variant === "icon" ? "size-8" : "h-7 px-2 text-xs",
        state === "done" && "text-success hover:text-success",
        state === "failed" && "text-danger hover:text-danger",
        className,
      )}
    >
      <Icon className={variant === "icon" ? "size-4" : "size-3.5"} aria-hidden />
      {variant === "text" && <span aria-live="polite">{caption}</span>}
      {variant === "icon" && (
        <span className="sr-only" aria-live="polite">
          {state === "done" || state === "failed" ? caption : ""}
        </span>
      )}
    </button>
  );
}
