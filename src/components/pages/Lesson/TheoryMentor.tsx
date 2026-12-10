"use client";

import { MessagesSquare, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { MentorThread } from "@/hooks/mentor/useMentor";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = { thread: MentorThread; onAsk: () => void; onOpen: () => void };

/** Под теорией: попросить наставника объяснить тему проще. Ответы открываются в панели наставника. */
export function TheoryMentor({ thread, onAsk, onOpen }: Props) {
  const { t } = useI18n();
  const m = t.lesson.mentor;
  const count = thread.answers.length;
  return (
    <div className="mt-6 flex flex-col gap-2.5 border-t border-dashed border-line pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium text-sky">
          <Sparkles className="size-4" aria-hidden />
          {m.name}
        </span>
        <Button
          size="sm"
          variant="secondary"
          icon={<Wand2 className="size-4" />}
          state={thread.pending ? "loading" : thread.failed ? "error" : "idle"}
          onClick={onAsk}
        >
          {count === 0 ? m.theorySimpler : m.theoryAgain}
        </Button>
        {count > 0 && (
          <Button size="sm" variant="ghost" icon={<MessagesSquare className="size-4" />} onClick={onOpen}>
            {m.answers(count)}
          </Button>
        )}
      </div>
      <p className="text-xs text-ink-3">{m.theoryNote}</p>
    </div>
  );
}
