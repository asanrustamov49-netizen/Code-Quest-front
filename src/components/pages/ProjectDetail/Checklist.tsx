"use client";

import { CircleAlert, LoaderCircle } from "lucide-react";
import { CheckMark } from "@/components/ui/CheckMark";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { ApiError } from "@/lib/api/client";
import type { ChecklistItem } from "@/types/project";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = {
  items: ChecklistItem[];
  /** Закрытый проект: отметки недоступны. */
  disabled: boolean;
  saving: boolean;
  error: ApiError | null;
  onToggle: (index: number) => void;
};

/** Этапы проекта. Отметки — памятка ученика, на проверку не влияют; сохраняются на сервере. */
export function Checklist({ items, disabled, saving, error, onToggle }: Props) {
  const { t } = useI18n();
  const pr = t.projects;
  const done = items.filter((i) => i.done).length;

  return (
    <section aria-labelledby="checklist-title" className="rounded-card border border-line bg-surface p-4 shadow-raise sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 id="checklist-title" className="font-semibold text-ink">
          {pr.stages}
        </h3>
        <span className="flex items-center gap-1.5 text-sm text-ink-3" aria-live="polite">
          {saving && <LoaderCircle className="size-3.5 animate-spin" aria-hidden />}
          {saving ? t.actions.saving : t.lesson.of(done, items.length)}
        </span>
      </div>
      <ProgressBar className="mt-2.5" size="sm" tone="success" value={done} max={items.length} label={pr.stagesChecked} valueText={t.lesson.of(done, items.length)} />

      <ol className="mt-4 flex flex-col gap-1">
        {items.map((item, i) => (
          <li key={i}>
            <label
              className={cn(
                "flex items-start gap-3 rounded-control px-2 py-2",
                disabled ? "cursor-not-allowed" : "cursor-pointer hover:bg-sunken",
              )}
            >
              <input type="checkbox" className="peer sr-only" checked={item.done} disabled={disabled} onChange={() => onToggle(i)} />
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-[1.5px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
                  item.done ? "border-success bg-success text-on-primary" : "border-line-strong bg-surface",
                  disabled && "opacity-50",
                )}
              >
                {item.done && <CheckMark className="size-3" />}
              </span>
              <span className={cn("text-[15px] leading-snug", item.done ? "text-ink-3 line-through decoration-line-strong" : "text-ink")}>
                <span className="mr-1.5 font-mono text-xs text-ink-3">{i + 1}.</span>
                {item.text}
              </span>
            </label>
          </li>
        ))}
      </ol>

      {error ? (
        <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-danger">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error.message}
        </p>
      ) : (
        <p className="mt-3 text-xs text-ink-3">{pr.checklistNote}</p>
      )}
    </section>
  );
}
