"use client";

import { Loader2, Pin, PinOff } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { ChatMessage } from "@/hooks/mentor/useMentorChat";
import { cn } from "@/utils/cn";

/**
 * Действия под репликой: «Копировать» у вопроса и ответа, «Закрепить» — у ответа кота.
 * У вопроса кнопки проявляются при наведении и фокусе (на сенсорных экранах видны всегда).
 */
export function MessageActions({ msg, pending, onPin }: { msg: ChatMessage; pending: boolean; onPin?: (pinned: boolean) => void }) {
  const { t } = useI18n();
  const m = t.mentorPage;
  const own = msg.role === "user";
  const saved = msg.id > 0;

  return (
    <div
      className={cn(
        "flex items-center gap-0.5",
        own && "opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100",
        !own && "-ml-1.5",
      )}
    >
      <CopyButton text={msg.text} label={own ? m.copyQuestion : m.copyAnswer} />
      {!own && onPin && saved && (
        <button
          type="button"
          onClick={() => onPin(!msg.pinned)}
          disabled={pending}
          aria-pressed={msg.pinned ?? false}
          aria-label={msg.pinned ? m.unpin : m.pin}
          title={msg.pinned ? m.unpin : m.pin}
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-control transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-60",
            msg.pinned ? "text-primary hover:text-primary" : "text-ink-3 hover:text-ink",
          )}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : msg.pinned ? (
            <PinOff className="size-4" aria-hidden />
          ) : (
            <Pin className="size-4" aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}
