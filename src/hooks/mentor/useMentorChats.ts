"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { deleteChat, listChats, updateChat } from "@/lib/api/mentor";
import { getToken } from "@/lib/api/token";
import type { MentorChat, MentorChatPatch } from "@/types/mentor";

/**
 * Общий список сохранённых чатов с котом: один на сайдбар и страницу кота (module store +
 * useSyncExternalStore). Новый чат, переименование, закрепление, архив и удаление сразу видны везде.
 */
export type ChatsState =
  | { status: "idle" | "loading" }
  | { status: "error"; error: ApiError }
  | { status: "ready"; chats: MentorChat[] };

type Store = { token: string | null; state: ChatsState; pending: Record<string, ChatAction> };
export type ChatAction = "rename" | "pin" | "archive" | "delete";

let store: Store = { token: null, state: { status: "idle" }, pending: {} };
const listeners = new Set<() => void>();
const SERVER: Store = { token: null, state: { status: "idle" }, pending: {} };

function set(next: Partial<Store>) {
  store = { ...store, ...next };
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Порядок как у backend: закреплённые, затем по последнему сообщению. */
function sortChats(chats: MentorChat[]): MentorChat[] {
  return [...chats].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
}

function chatsNow(): MentorChat[] {
  return store.state.status === "ready" ? store.state.chats : [];
}

let inflight: Promise<void> | null = null;
function load(force = false) {
  const token = getToken();
  if (!token) return;
  if (!force && store.token === token && (store.state.status === "ready" || inflight)) return;
  if (store.token !== token) set({ token, state: { status: "idle" }, pending: {} });
  if (store.state.status !== "ready") set({ state: { status: "loading" } });
  inflight = listChats()
    .then((chats) => {
      if (store.token === token) set({ state: { status: "ready", chats: sortChats(chats) } });
    })
    .catch((e: unknown) => {
      if (store.token === token && store.state.status !== "ready") set({ state: { status: "error", error: e instanceof ApiError ? e : unknownError() } });
    })
    .finally(() => {
      inflight = null;
    });
}

/** Чат создан или получил сообщение — поднять в списке (вызывает useMentorChat). */
export function upsertChat(chat: MentorChat) {
  if (store.state.status !== "ready") {
    load(true);
    return;
  }
  set({ state: { status: "ready", chats: sortChats([chat, ...chatsNow().filter((c) => c.id !== chat.id)]) } });
}

/** Подписка на список чатов и действия над ними. `enabled` — пользователь вошёл. */
export function useMentorChats(enabled: boolean) {
  const snap = useSyncExternalStore(subscribe, () => store, () => SERVER);

  useEffect(() => {
    if (enabled) load();
  }, [enabled]);

  const act = useCallback(async (id: string, action: ChatAction, run: () => Promise<void>): Promise<ApiError | null> => {
    if (store.pending[id]) return null;
    set({ pending: { ...store.pending, [id]: action } });
    try {
      await run();
      return null;
    } catch (e) {
      return e instanceof ApiError ? e : unknownError();
    } finally {
      const { [id]: _done, ...rest } = store.pending;
      void _done;
      set({ pending: rest });
    }
  }, []);

  const patch = useCallback(
    (id: string, action: ChatAction, body: MentorChatPatch) =>
      act(id, action, async () => {
        const chat = await updateChat(id, body);
        set({ state: { status: "ready", chats: sortChats(chatsNow().map((c) => (c.id === id ? chat : c))) } });
      }),
    [act],
  );

  return {
    state: snap.state,
    pending: snap.pending,
    reload: () => load(true),
    rename: (id: string, title: string) => patch(id, "rename", { title }),
    setPinned: (id: string, pinned: boolean) => patch(id, "pin", { pinned }),
    setArchived: (id: string, archived: boolean) => patch(id, "archive", { archived }),
    remove: (id: string) =>
      act(id, "delete", async () => {
        await deleteChat(id);
        set({ state: { status: "ready", chats: chatsNow().filter((c) => c.id !== id) } });
        window.dispatchEvent(new CustomEvent(CHAT_DELETED_EVENT, { detail: id }));
      }),
  };
}

/** Открытая страница чата слушает удаление, чтобы уйти на новый разговор. */
export const CHAT_DELETED_EVENT = "codequest:mentor-chat-deleted";
