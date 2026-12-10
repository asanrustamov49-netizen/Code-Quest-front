"use client";

import { Pin, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { ChatMessage } from "@/hooks/mentor/useMentorChat";

/** Первая строка ответа без разметки Markdown — для полоски закреплённых. */
function excerpt(text: string): string {
  const line = text
    .replace(/```[\s\S]*?```/g, " ")
    .split("\n")
    .map((l) => l.replace(/^\s*(#{1,6}|[-*+]|\d+[.)]|>)\s*/, "").replace(/[*_`]/g, "").trim())
    .find(Boolean);
  return line ?? text.slice(0, 80);
}

/**
 * Полоска закреплённых ответов под шапкой чата (как закреп в мессенджерах): показывает один ответ,
 * клик прокручивает к нему, следующий клик — к следующему. Крестик открепляет показанный.
 */
export function PinnedAnswers({ pinned, onJump, onUnpin, pending }: { pinned: ChatMessage[]; onJump: (id: number) => void; onUnpin: (id: number) => void; pending: number[] }) {
  const { t } = useI18n();
  const m = t.mentorPage;
  const [index, setIndex] = useState(0);
  if (pinned.length === 0) return null;
  const at = Math.min(index, pinned.length - 1);
  const shown = pinned[at]!;

  return (
    <div className="mx-auto flex w-full max-w-3xl items-center gap-2 border-t border-line px-4 py-1.5 sm:px-6">
      <button
        type="button"
        onClick={() => {
          onJump(shown.id);
          setIndex((at + 1) % pinned.length);
        }}
        title={m.pinnedJump}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-control py-1 pr-2 text-left transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span aria-hidden className="flex h-8 w-0.5 shrink-0 flex-col gap-0.5">
          {pinned.slice(0, 4).map((p, i) => (
            <span key={p.id} className={i === Math.min(at, 3) ? "flex-1 rounded-full bg-primary" : "flex-1 rounded-full bg-line-strong"} />
          ))}
        </span>
        <Pin className="size-4 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0 leading-tight">
          <span className="block text-xs font-medium text-primary">{m.pinnedAnswer(at + 1, pinned.length)}</span>
          <span className="block truncate text-sm text-ink-2">{excerpt(shown.text)}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onUnpin(shown.id)}
        disabled={pending.includes(shown.id)}
        aria-label={m.unpin}
        title={m.unpin}
        className="grid size-8 shrink-0 place-items-center rounded-control text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
