"use client";

import { MessagesSquare, X } from "lucide-react";
import { useRef } from "react";
import { MentorChatList } from "@/components/layout/MentorChatList";
import { Tip } from "@/components/ui/Tip";
import { useI18n } from "@/hooks/i18n/useI18n";

/** «Все чаты» на телефоне и планшете: сайдбара там нет, список открывается панелью слева. */
export function MentorChatsSheet() {
  const { t } = useI18n();
  const c = t.chats;
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <Tip label={c.openList} align="end">
        <button
          type="button"
          aria-label={c.openList}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
          className="grid size-9 place-items-center rounded-control text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <MessagesSquare className="size-[18px]" aria-hidden />
        </button>
      </Tip>
      <dialog
        ref={dialog}
        aria-labelledby="mentor-chats-title"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="side-sheet side-sheet-left m-0 mr-auto h-dvh max-h-none w-[min(340px,88vw)] max-w-none overflow-hidden border-r border-line bg-surface p-0 text-ink backdrop:bg-scrim open:flex open:flex-col"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-3">
          <h2 id="mentor-chats-title" className="min-w-0 flex-1 text-base font-semibold text-ink">
            {c.list}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={t.mentorPage.panel.close}
            className="grid size-9 shrink-0 place-items-center rounded-control text-ink-3 hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <X className="size-[18px]" aria-hidden />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          <MentorChatList variant="sheet" onNavigate={close} />
        </div>
      </dialog>
    </div>
  );
}
