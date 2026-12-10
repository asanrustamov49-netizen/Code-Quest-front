"use client";

import { Bug, Lightbulb, MessagesSquare, ScanText, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { MentorAction, MentorAsk, MentorThread } from "@/hooks/mentor/useMentor";
import { useI18n } from "@/hooks/i18n/useI18n";

export type MentorControls = {
  thread: MentorThread;
  onAsk: (ask: MentorAsk) => void;
  onOpen: () => void;
};

type Props = MentorControls & {
  /** Текущий код или ответ ученика — уходит наставнику вместе с запросом. */
  answer: string;
  /** Ошибка последней неудачной попытки; нет — «Объясни ошибку» недоступна. */
  error: string | null;
  /** Задание с кодом: можно попросить объяснить свой код по шагам. */
  canExplainCode: boolean;
  solved: boolean;
};

/** Ряд действий AI-наставника под заданием. Ответы открываются в панели наставника. */
export function MentorActions({ thread, onAsk, onOpen, answer, error, canExplainCode, solved }: Props) {
  const { t } = useI18n();
  const m = t.lesson.mentor;
  // Решённое задание без кода: просить нечего, а ответов нет — ряд не нужен.
  if (solved && !canExplainCode && thread.answers.length === 0) return null;

  const busy = thread.pending !== null;
  const state = (action: MentorAction) =>
    thread.pending === action ? "loading" : thread.failed?.action === action ? "error" : "idle";

  const action = (kind: MentorAction, label: string, icon: ReactNode, disabled: boolean, title?: string) => (
    <Button
      size="sm"
      variant="secondary"
      icon={icon}
      state={state(kind)}
      disabled={disabled || (busy && thread.pending !== kind)}
      title={title}
      onClick={() => onAsk({ action: kind, code: answer, error: error ?? undefined })}
    >
      {label}
    </Button>
  );

  return (
    <div className="flex flex-col gap-2.5 border-t border-dashed border-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium text-sky">
          <Sparkles className="size-4" aria-hidden />
          {m.name}
        </span>
        {!solved && action("hint", m.hint, <Lightbulb className="size-4" />, false)}
        {!solved &&
          action("error", m.explainError, <Bug className="size-4" />, error === null, error === null ? m.checkFirst : undefined)}
        {canExplainCode &&
          action("code", m.explainCode, <ScanText className="size-4" />, answer.trim() === "", answer.trim() === "" ? m.editorEmpty : undefined)}
        {thread.answers.length > 0 && (
          <Button size="sm" variant="ghost" icon={<MessagesSquare className="size-4" />} onClick={onOpen}>
            {m.answers(thread.answers.length)}
          </Button>
        )}
      </div>
      {!solved && <p className="text-xs text-ink-3">{m.bonusNote}</p>}
    </div>
  );
}
