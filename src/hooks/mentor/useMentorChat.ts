"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { createChat, getChat, pinChatMessage, sendChatMessage } from "@/lib/api/mentor";
import type { MentorMessage, MentorSource } from "@/types/mentor";
import { upsertChat } from "./useMentorChats";

export const CHAT_MESSAGE_MAX = 2000;

export type ChatMessage = { id: number; role: "user" | "assistant"; text: string; source?: MentorSource; pinned?: boolean };

export type MentorChatState = { status: "idle" | "loading" } | { status: "error"; error: ApiError; failed: string };
/** Загрузка сохранённого чата по адресу `/mentor/<id>`. */
export type MentorChatLoad = { status: "ready" | "loading" } | { status: "error"; error: ApiError };

const toMessage = (m: MentorMessage): ChatMessage => ({ id: m.id, role: m.role, text: m.text, pinned: m.pinned, ...(m.source ? { source: m.source } : {}) });

/**
 * Разговор с котом, сохранённый на сервере (`/mentor/chats`). `chatId` — из адреса; `null` — новый
 * разговор: первый вопрос создаёт чат, и `send` возвращает его id (страница меняет адрес без перезагрузки).
 */
export function useMentorChat(chatId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [state, setState] = useState<MentorChatState>({ status: "idle" });
  const [load, setLoad] = useState<MentorChatLoad>({ status: chatId ? "loading" : "ready" });
  const [disclaimer, setDisclaimer] = useState<string | null>(null);
  /** id чата, чьи сообщения сейчас в ленте (после создания совпадает с новым адресом — грузить не нужно). */
  const active = useRef<string | null>(null);
  const busy = useRef(false);
  const tempId = useRef(-1);
  const [reloadKey, setReloadKey] = useState(0);
  const seenReload = useRef(0);

  useEffect(() => {
    if (chatId === active.current && reloadKey === seenReload.current) return;
    active.current = chatId;
    seenReload.current = reloadKey;
    let alive = true;
    const timer = window.setTimeout(() => {
      setState({ status: "idle" });
      if (!chatId) {
        setMessages([]);
        setLoad({ status: "ready" });
        return;
      }
      setMessages([]);
      setLoad({ status: "loading" });
      getChat(chatId)
        .then((r) => {
          if (!alive) return;
          setMessages(r.messages.map(toMessage));
          setLoad({ status: "ready" });
        })
        .catch((e: unknown) => {
          if (alive) setLoad({ status: "error", error: e instanceof ApiError ? e : unknownError() });
        });
    }, 0);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [chatId, reloadKey]);

  const send = useCallback(async (raw: string): Promise<{ ok: boolean; chatId: string | null }> => {
    const message = raw.trim().slice(0, CHAT_MESSAGE_MAX);
    if (!message || busy.current) return { ok: false, chatId: active.current };
    busy.current = true;
    const pendingId = tempId.current--;
    setMessages((all) => [...all, { id: pendingId, role: "user", text: message }]);
    setState({ status: "loading" });
    const target = active.current;
    try {
      const r = target ? await sendChatMessage(target, message) : await createChat(message);
      active.current = r.chat.id;
      setMessages((all) => [...all.filter((m) => m.id !== pendingId), ...r.messages.map(toMessage)]);
      setDisclaimer(r.disclaimer);
      setState({ status: "idle" });
      upsertChat(r.chat);
      return { ok: true, chatId: r.chat.id };
    } catch (e) {
      // вопрос без ответа убираем из ленты; текст вернётся в поле ввода
      setMessages((all) => all.filter((m) => m.id !== pendingId));
      setState({ status: "error", error: e instanceof ApiError ? e : unknownError(), failed: message });
      return { ok: false, chatId: target };
    } finally {
      busy.current = false;
    }
  }, []);

  const retryLoad = useCallback(() => setReloadKey((k) => k + 1), []);

  /** id сообщений, которые сейчас закрепляются или открепляются (кнопка в ожидании). */
  const [pinning, setPinning] = useState<number[]>([]);

  /** Закрепить ответ: в ленте меняется сразу, при ошибке возвращается как было. */
  const pin = useCallback(async (messageId: number, pinned: boolean): Promise<ApiError | null> => {
    const chat = active.current;
    if (!chat || messageId < 0) return null;
    const mark = (v: boolean) => setMessages((all) => all.map((m) => (m.id === messageId ? { ...m, pinned: v } : m)));
    setPinning((ids) => [...ids, messageId]);
    mark(pinned);
    try {
      await pinChatMessage(chat, messageId, pinned);
      return null;
    } catch (e) {
      if (active.current === chat) mark(!pinned);
      return e instanceof ApiError ? e : unknownError();
    } finally {
      setPinning((ids) => ids.filter((id) => id !== messageId));
    }
  }, []);

  return { messages, state, load, disclaimer, send, retryLoad, pin, pinning };
}
