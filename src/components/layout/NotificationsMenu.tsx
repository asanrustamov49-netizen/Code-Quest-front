"use client";

import { Bell, CheckCheck, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import Link from "@/components/ui/Link";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useNotifications } from "@/hooks/notifications/useNotifications";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/format";
import { NotificationIcon } from "./NotificationItem";

const LIMIT = 6;

/** Колокольчик в шапке: число непрочитанных и панель с вкладками «Все» / «Непрочитанные». */
export function NotificationsMenu() {
  const { t, locale, path } = useI18n();
  const n = t.notif;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const notes = useNotifications(true);
  const list = (tab === "unread" ? notes.items.filter((x) => !x.read) : notes.items).slice(0, LIMIT);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => !rootRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={notes.unread ? n.openWithCount(notes.unread) : n.open}
        title={n.open}
        className={cn(
          "relative grid size-9 place-items-center rounded-control border border-line bg-surface text-ink-2 transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          open && "border-line-strong text-ink",
        )}
      >
        <Bell className="size-[18px]" aria-hidden />
        {notes.unread > 0 && (
          <span aria-hidden className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-danger px-1 text-[11px] leading-none font-semibold text-on-primary tabular-nums">
            {notes.unread > 9 ? "9+" : notes.unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={n.open}
          className="fixed top-[68px] right-3 left-3 z-50 overflow-hidden rounded-panel border border-line bg-surface shadow-[0_18px_44px_-14px_var(--c-shadow)] motion-safe:animate-menu-in sm:absolute sm:top-full sm:left-auto sm:mt-2 sm:w-[380px] sm:right-0"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
            <div role="tablist" aria-label={n.open} className="flex gap-1">
              {(["all", "unread"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-control px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    tab === key ? "bg-sunken font-medium text-ink" : "text-ink-3 hover:text-ink",
                  )}
                >
                  {n.tabs[key]}
                  {key === "unread" && notes.unread > 0 && <span className="rounded-full bg-primary-soft px-1.5 text-xs font-semibold text-primary tabular-nums">{notes.unread}</span>}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={notes.markAllRead}
              disabled={notes.unread === 0}
              className="flex h-8 items-center gap-1.5 rounded-control px-2 text-sm whitespace-nowrap text-primary transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-ink-3 disabled:hover:bg-transparent"
            >
              <CheckCheck className="size-4" aria-hidden />
              {n.markAll}
            </button>
          </div>

          <div className="max-h-[min(420px,60vh)] overflow-y-auto p-1.5" aria-live="polite">
            {notes.status === "loading" || notes.status === "idle" ? (
              <p className="px-3 py-8 text-center text-sm text-ink-3">{n.loading}</p>
            ) : notes.status === "error" ? (
              <p className="px-3 py-8 text-center text-sm text-danger">{n.error}</p>
            ) : list.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-pretty text-ink-3">{tab === "unread" && notes.items.length ? n.emptyUnread : n.empty}</p>
            ) : (
              <ul>
                {list.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        notes.markRead(item.id);
                        setOpen(false);
                        router.push(path(item.href));
                      }}
                      className="flex w-full items-start gap-3 rounded-control px-2.5 py-2.5 text-left transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus"
                    >
                      <NotificationIcon kind={item.kind} unread={!item.read} />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block text-sm text-pretty", item.read ? "text-ink-2" : "font-medium text-ink")}>{n.title[item.kind](item.name)}</span>
                        <span className="mt-0.5 block text-xs text-ink-3">{formatRelative(locale, item.at, t.time.justNow)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1 border-t border-line px-4 py-3 text-sm font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus"
          >
            {n.seeAll}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
