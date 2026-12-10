"use client";

import { Archive, ArchiveRestore, ChevronDown, MoreHorizontal, Pencil, Pin, PinOff, Plus, RotateCw, Trash2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "@/components/ui/Link";
import { useToast } from "@/components/ui/Toast";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useMentorChats, type ChatAction } from "@/hooks/mentor/useMentorChats";
import { stripLocale } from "@/i18n/config";
import type { MentorChat } from "@/types/mentor";
import { cn } from "@/utils/cn";

/** id открытого чата из адреса `/<lang>/mentor/<id>`. */
export function chatIdFromPath(pathname: string | null): string | null {
  const m = /^\/mentor\/([^/?#]+)/.exec(stripLocale(pathname ?? ""));
  return m ? decodeURIComponent(m[1]!) : null;
}

type MenuAction = "pin" | "rename" | "archive" | "delete";
/** Клавиши действий: по физической клавише (e.code) — работают и на русской раскладке. */
const KEYS: Record<MenuAction, { codes: string[]; cap: string }> = {
  pin: { codes: ["KeyP"], cap: "P" },
  rename: { codes: ["KeyR", "F2"], cap: "R" },
  archive: { codes: ["KeyA"], cap: "A" },
  delete: { codes: ["Delete", "Backspace"], cap: "Del" },
};
function actionFor(e: KeyboardEvent): MenuAction | null {
  if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing) return null;
  return (Object.keys(KEYS) as MenuAction[]).find((a) => KEYS[a].codes.includes(e.code)) ?? null;
}

type Props = {
  /** `sidebar` — под пунктом «Кот-наставник»; `sheet` — панель «Все чаты» на телефоне. */
  variant?: "sidebar" | "sheet";
  /** Закрыть панель после перехода (телефон). */
  onNavigate?: () => void;
};

/**
 * Сохранённые чаты с котом: закреплённые сверху, затем по последнему сообщению; архив — свёрнутым
 * списком внизу. У каждого чата меню «⋯» (наведение, фокус, правый клик, Shift+F10) с действиями
 * «закрепить / переименовать / в архив / удалить»; у каждого действия своя клавиша.
 */
export function MentorChatList({ variant = "sidebar", onNavigate }: Props) {
  const { t } = useI18n();
  const c = t.chats;
  const toast = useToast();
  const pathname = usePathname();
  const activeId = chatIdFromPath(pathname);
  const signedIn = useHasToken() === true;
  const chats = useMentorChats(signedIn);
  const [menu, setMenu] = useState<{ chat: MentorChat; anchor: HTMLElement } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<MentorChat | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);

  if (!signedIn) return null;

  const fail = (error: { message: string } | null) => {
    if (error) toast.show({ kind: "error", title: c.failed, description: error.message });
  };

  const run = async (chat: MentorChat, action: MenuAction) => {
    setMenu(null);
    if (action === "rename") return setRenaming(chat.id);
    if (action === "delete") return setConfirm(chat);
    if (action === "pin") fail(await chats.setPinned(chat.id, !chat.pinned));
    if (action === "archive") fail(await chats.setArchived(chat.id, !chat.archived));
  };

  const list = chats.state.status === "ready" ? chats.state.chats : [];
  const live = list.filter((chat) => !chat.archived);
  const archived = list.filter((chat) => chat.archived);

  const row = (chat: MentorChat) => (
    <ChatRow
      key={chat.id}
      chat={chat}
      active={chat.id === activeId}
      pending={chats.pending[chat.id] ?? null}
      renaming={renaming === chat.id}
      menuOpen={menu?.chat.id === chat.id}
      onOpenMenu={(anchor) => setMenu({ chat, anchor })}
      onAction={(action) => void run(chat, action)}
      onRename={async (title) => {
        setRenaming(null);
        if (title && title !== chat.title) fail(await chats.rename(chat.id, title));
      }}
      onCancelRename={() => setRenaming(null)}
      onNavigate={onNavigate}
    />
  );

  return (
    <div className={cn("mentor-chats", variant === "sidebar" ? "sb-hide pt-1 pl-4" : "[&_li>a]:h-11 [&_li>button]:size-9")}>
      <div className="flex h-8 items-center justify-between pr-1 pl-3">
        <span className="text-xs font-medium text-ink-3" id={`chats-title-${variant}`}>
          {c.title}
        </span>
        <Link
          href="/mentor"
          onClick={onNavigate}
          aria-label={c.newChat}
          title={c.newChat}
          className="grid size-7 place-items-center rounded-control text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Plus className="size-4" aria-hidden />
        </Link>
      </div>

      {chats.state.status === "loading" || chats.state.status === "idle" ? (
        <ul aria-busy className="flex flex-col gap-1 px-3 py-1" aria-label={c.list}>
          {[70, 55, 80].map((w) => (
            <li key={w} className="h-4 animate-pulse rounded bg-sunken" style={{ width: `${w}%` }} />
          ))}
        </ul>
      ) : chats.state.status === "error" ? (
        <div role="alert" className="flex items-center gap-2 px-3 py-1 text-xs text-ink-3">
          <span className="min-w-0 flex-1">{c.loadError}</span>
          <button type="button" onClick={chats.reload} className="inline-flex items-center gap-1 rounded-control px-1.5 py-1 text-primary hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-focus">
            <RotateCw className="size-3.5" aria-hidden />
            {c.retry}
          </button>
        </div>
      ) : live.length === 0 && archived.length === 0 ? (
        <p className="px-3 py-1 text-xs leading-snug text-ink-3">{c.empty}</p>
      ) : (
        <div className={cn(variant === "sidebar" && "max-h-[min(42vh,380px)] overflow-y-auto overscroll-contain")}>
          <ul aria-labelledby={`chats-title-${variant}`} className="flex flex-col gap-px">
            {live.map(row)}
          </ul>
          {archived.length > 0 && (
            <div className="mt-1">
              <button
                type="button"
                onClick={() => setArchiveOpen((v) => !v)}
                aria-expanded={archiveOpen}
                className="flex h-7 w-full items-center gap-1.5 rounded-control px-3 text-xs text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <ChevronDown className={cn("size-3.5 transition-transform motion-reduce:transition-none", !archiveOpen && "-rotate-90")} aria-hidden />
                {c.archived(archived.length)}
              </button>
              {archiveOpen && <ul className="flex flex-col gap-px opacity-80">{archived.map(row)}</ul>}
            </div>
          )}
        </div>
      )}

      {menu && <ChatMenu chat={menu.chat} anchor={menu.anchor} onClose={() => setMenu(null)} onAction={(a) => void run(menu.chat, a)} />}
      <DeleteDialog
        chat={confirm}
        pending={confirm ? chats.pending[confirm.id] === "delete" : false}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          if (!confirm) return;
          const error = await chats.remove(confirm.id);
          if (error) fail(error);
          else setConfirm(null);
        }}
      />
    </div>
  );
}

function ChatRow({
  chat,
  active,
  pending,
  renaming,
  menuOpen,
  onOpenMenu,
  onAction,
  onRename,
  onCancelRename,
  onNavigate,
}: {
  chat: MentorChat;
  active: boolean;
  pending: ChatAction | null;
  renaming: boolean;
  menuOpen: boolean;
  onOpenMenu: (anchor: HTMLElement) => void;
  onAction: (action: MenuAction) => void;
  onRename: (title: string) => void;
  onCancelRename: () => void;
  onNavigate?: () => void;
}) {
  const { t } = useI18n();
  const c = t.chats;
  const more = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    if (!renaming) return;
    done.current = false;
    input.current?.focus();
    input.current?.select();
  }, [renaming]);

  if (renaming) {
    const finish = (save: boolean) => {
      if (done.current) return;
      done.current = true;
      if (save) onRename(input.current?.value.trim().slice(0, 80) ?? "");
      else onCancelRename();
    };
    return (
      <li className="px-1">
        <input
          ref={input}
          defaultValue={chat.title}
          maxLength={80}
          aria-label={c.renameLabel}
          title={c.renameHint}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              finish(true);
            } else if (e.key === "Escape") {
              e.preventDefault();
              finish(false);
            }
          }}
          onBlur={() => finish(true)}
          className="h-9 w-full rounded-control border border-primary bg-surface px-2.5 text-sm text-ink outline-none ring-3 ring-primary-soft"
        />
      </li>
    );
  }

  const onKeyDown = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault();
      if (more.current) onOpenMenu(more.current);
      return;
    }
    const action = actionFor(e);
    if (!action || (action === "delete" && e.code === "Backspace")) return;
    e.preventDefault();
    onAction(action);
  };

  return (
    <li
      className="group relative"
      onContextMenu={(e) => {
        e.preventDefault();
        if (more.current) onOpenMenu(more.current);
      }}
    >
      <Link
        href={`/mentor/${chat.id}`}
        onClick={onNavigate}
        onKeyDown={onKeyDown}
        aria-current={active ? "page" : undefined}
        aria-keyshortcuts="P R A Delete Shift+F10"
        title={chat.title}
        className={cn(
          "flex h-9 items-center gap-2 rounded-control pr-9 pl-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          active ? "bg-primary-soft font-medium text-primary" : "text-ink-2 hover:bg-sunken hover:text-ink",
          pending === "delete" && "opacity-50",
        )}
      >
        {chat.pinned && <Pin className="size-3.5 shrink-0 -rotate-45 text-ink-3" aria-label={c.pinned} />}
        <span className="min-w-0 flex-1 truncate">{chat.title}</span>
      </Link>
      <button
        ref={more}
        type="button"
        aria-label={c.more(chat.title)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        disabled={pending !== null}
        onClick={(e) => onOpenMenu(e.currentTarget)}
        className={cn(
          "absolute top-1/2 right-1 grid size-7 -translate-y-1/2 place-items-center rounded-control text-ink-3 transition-[opacity,background-color,color] hover:bg-line/60 hover:text-ink focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-wait",
          menuOpen || pending ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100",
        )}
      >
        {pending ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : <MoreHorizontal className="size-4" aria-hidden />}
      </button>
    </li>
  );
}

/** Меню действий: position: fixed (сайдбар прокручивается и обрезал бы его), клавиши P / R / A / Del. */
function ChatMenu({ chat, anchor, onClose, onAction }: { chat: MentorChat; anchor: HTMLElement; onClose: () => void; onAction: (a: MenuAction) => void }) {
  const { t } = useI18n();
  const c = t.chats;
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const items: { action: MenuAction; label: string; icon: ReactNode; danger?: boolean }[] = [
    { action: "pin", label: chat.pinned ? c.unpin : c.pin, icon: chat.pinned ? <PinOff className="size-4" aria-hidden /> : <Pin className="size-4" aria-hidden /> },
    { action: "rename", label: c.rename, icon: <Pencil className="size-4" aria-hidden /> },
    { action: "archive", label: chat.archived ? c.unarchive : c.archive, icon: chat.archived ? <ArchiveRestore className="size-4" aria-hidden /> : <Archive className="size-4" aria-hidden /> },
    { action: "delete", label: c.delete, icon: <Trash2 className="size-4" aria-hidden />, danger: true },
  ];

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const menu = ref.current;
      const w = menu?.offsetWidth ?? 232;
      const h = menu?.offsetHeight ?? 180;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
      const below = r.bottom + 6;
      const top = below + h > window.innerHeight - 8 ? Math.max(8, r.top - h - 6) : below;
      setPos({ top, left });
    };
    place();
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const close = () => onClose();
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose();
    };
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("pointerdown", outside);
    };
  }, [anchor, onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = all.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      onClose();
      anchor.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      all[e.key === "Home" ? 0 : all.length - 1]?.focus();
    } else {
      const action = actionFor(e);
      if (action) {
        e.preventDefault();
        onAction(action);
      }
    }
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={c.menu}
      onKeyDown={onKeyDown}
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      className="chat-menu fixed z-[70] w-58 rounded-card border border-line bg-surface p-1.5 text-sm shadow-[0_16px_40px_-12px_var(--c-shadow)]"
    >
      {items.map((item) => (
        <button
          key={item.action}
          type="button"
          role="menuitem"
          tabIndex={-1}
          aria-keyshortcuts={KEYS[item.action].cap === "Del" ? "Delete" : KEYS[item.action].cap}
          onClick={() => onAction(item.action)}
          className={cn(
            "flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-left outline-none transition-colors",
            item.danger ? "text-danger hover:bg-danger-soft focus:bg-danger-soft" : "text-ink-2 hover:bg-sunken hover:text-ink focus:bg-sunken focus:text-ink",
            item.danger && "mt-1",
          )}
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          <kbd className="kbd-hint min-w-6 rounded-md border border-b-2 border-line bg-surface px-1.5 text-center font-mono text-[11px] leading-4 text-ink-3 [@media(hover:none)]:hidden">{KEYS[item.action].cap}</kbd>
        </button>
      ))}
    </div>
  );
}

function DeleteDialog({ chat, pending, onCancel, onConfirm }: { chat: MentorChat | null; pending: boolean; onCancel: () => void; onConfirm: () => void }) {
  const { t } = useI18n();
  const c = t.chats;
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (chat && !d.open) d.showModal();
    if (!chat && d.open) d.close();
  }, [chat]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onCancel();
      }}
      onClick={(e) => e.target === e.currentTarget && !pending && onCancel()}
      aria-labelledby="chat-delete-title"
      className="confirm-dialog m-auto w-[min(420px,calc(100vw-2rem))] rounded-panel border border-line bg-surface p-0 text-ink shadow-[0_24px_64px_-16px_var(--c-shadow)] backdrop:bg-scrim"
    >
      <div className="p-5">
        <h2 id="chat-delete-title" className="text-base font-semibold">
          {c.confirmTitle}
        </h2>
        <p className="mt-2 text-sm text-pretty text-ink-2">{c.confirmText(chat?.title ?? "")}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="h-9 rounded-control px-3.5 text-sm font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {c.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending || undefined}
            className="inline-flex h-9 items-center gap-2 rounded-control bg-danger px-3.5 text-sm font-medium text-paper transition-[background-color,opacity] hover:bg-danger/90 disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {pending ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
            {pending ? c.deleting : c.delete}
          </button>
        </div>
      </div>
    </dialog>
  );
}
