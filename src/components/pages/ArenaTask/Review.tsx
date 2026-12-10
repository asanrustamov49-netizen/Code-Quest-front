"use client";

import { BookOpen, CircleAlert, EyeOff } from "lucide-react";
import { useState } from "react";
import { formatValue } from "@/components/pages/CodeEditor/TestResults";
import { CodeBlock } from "@/components/pages/Lesson/Markdown";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useArenaReview } from "@/hooks/arena/useArenaReview";
import type { ArenaReview, ArenaTask } from "@/types/arena";
import { useI18n } from "@/hooks/i18n/useI18n";

const NEEDED_ATTEMPTS = 3;

/** Разбор задачи: эталон, объяснение и все тесты. Открывается по кнопке — до решения он раскрывает ответ. */
export function Review({ task }: { task: ArenaTask }) {
  const { t: tr } = useI18n();
  const ar = tr.arena;
  const { load, status, error } = useArenaReview();
  const [review, setReview] = useState<ArenaReview | null>(null);

  const open = async () => {
    const result = await load(task.id);
    if (result) setReview(result);
  };

  return (
    <section aria-labelledby="review-title" className="rounded-card border border-line bg-surface p-4 shadow-raise sm:p-5">
      <h3 id="review-title" className="flex items-center gap-2 text-lg font-semibold text-ink">
        <BookOpen className="size-5 text-violet" aria-hidden />
        {ar.review}
      </h3>

      {!task.reviewAvailable ? (
        <p className="mt-2 text-ink-2">
          {ar.reviewLocked(Math.min(task.attempts, NEEDED_ATTEMPTS), NEEDED_ATTEMPTS)}
        </p>
      ) : !review ? (
        <div className="mt-2 flex flex-col items-start gap-3">
          <p className="text-ink-2">
            {task.solved
              ? ar.reviewSolved
              : ar.reviewSpoiler}
          </p>
          <Button variant="secondary" state={status === "loading" ? "loading" : status === "error" ? "error" : "idle"} onClick={() => void open()}>
            {ar.showReview}
          </Button>
          {status === "error" && error && (
            <p role="alert" className="flex items-start gap-2 text-sm text-danger">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error.message}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-4">
          <p className="leading-relaxed text-ink">{review.explanation}</p>
          <CodeBlock code={review.solution} label={ar.solution} />
          <div>
            <p className="text-sm font-medium text-ink">{ar.allTests}</p>
            <ul className="mt-2 flex flex-col divide-y divide-line rounded-control border border-line">
              {review.tests.map((t) => (
                <li key={t.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 basis-48 text-ink">{t.name}</span>
                  {!t.name.includes(t.call) && (
                    <code className="font-mono text-xs text-ink-2">
                      {t.call} → {formatValue(t.expected)}
                    </code>
                  )}
                  {t.hidden && (
                    <Badge>
                      <EyeOff className="size-3" aria-hidden />
                      {ar.hidden}
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
