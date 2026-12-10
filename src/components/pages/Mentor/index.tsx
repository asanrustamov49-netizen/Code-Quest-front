"use client";

import { ArrowUp, MessageCirclePlus, Pin, RotateCw, Sparkles, WifiOff } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { chatIdFromPath } from "@/components/layout/MentorChatList";
import Link from "@/components/ui/Link";
import { Button } from "@/components/ui/Button";
import { CatMascot, type CatMood } from "@/components/ui/CatMascot";
import { Markdown } from "@/components/pages/Lesson/Markdown";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useProjects } from "@/hooks/projects/useProjects";
import { useSession } from "@/hooks/auth/useSession";
import { useI18n } from "@/hooks/i18n/useI18n";
import { takeMentorDraft } from "@/hooks/mentor/mentorDraft";
import { CHAT_MESSAGE_MAX, useMentorChat } from "@/hooks/mentor/useMentorChat";
import { CHAT_DELETED_EVENT, useMentorChats } from "@/hooks/mentor/useMentorChats";
import { useMentorLook } from "@/hooks/mentor/useMentorLook";
import { withLocale } from "@/i18n/config";
import { Tip } from "@/components/ui/Tip";
import { useToast } from "@/components/ui/Toast";
import { useAppearance } from "@/hooks/settings/useAppearance";
import { cn } from "@/utils/cn";
import { MentorChatsSheet } from "./MentorChatsSheet";
import { MentorPanel } from "./MentorPanel";
import { MessageActions } from "./MessageActions";
import { PinnedAnswers } from "./PinnedAnswers";

/**
 * Кот-наставник: свободный разговор с AI о программировании. Разговоры сохраняются (`/mentor/chats`):
 * `/mentor` — новый чат, `/mentor/<id>` — сохранённый; список чатов — в сайдбаре и в «Все чаты» на телефоне.
 */
export default function Mentor() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const chatId = chatIdFromPath(usePathname());
  const m = t.mentorPage;
  const session = useSession();
  const logout = useLogout();
  const signedIn = useHasToken() === true;
  const projects = useProjects(signedIn);
  const chats = useMentorChats(signedIn);
  const current = chatId && chats.state.status === "ready" ? chats.state.chats.find((c) => c.id === chatId) : undefined;
  const me = session.status === "ready" ? session.me : null;
  const { messages, state, load, disclaimer, send, retryLoad, pin, pinning } = useMentorChat(chatId);
  const toast = useToast();
  const sendWithCtrl = useAppearance().appearance.send === "ctrl";
  const pinned = messages.filter((msg) => msg.pinned);
  const togglePin = async (id: number, value: boolean) => {
    const error = await pin(id, value);
    if (error) toast.show({ kind: "error", title: m.pinFailed, description: error.message });
  };
  /** Прокрутить к реплике и коротко подсветить её. */
  const jumpTo = (id: number) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("msg-flash");
    void el.offsetWidth;
    el.classList.add("msg-flash");
  };
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const loading = state.status === "loading";
  const { look } = useMentorLook();

  // новая реплика — прокрутить страницу вниз (лента прокручивается вместе со страницей, поле ввода «парит» внизу)
  useEffect(() => {
    if (messages.length === 0) return;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  }, [messages.length, loading]);

  const ask = async (text: string) => {
    if (loading || !text.trim()) return;
    setDraft("");
    const r = await send(text);
    if (!r.ok) setDraft(text);
    // первый вопрос создал чат — адрес /mentor → /mentor/<id> без перезагрузки и без потери ленты
    else if (r.chatId && chatIdFromPath(window.location.pathname) !== r.chatId) {
      window.history.replaceState(null, "", withLocale(locale, `/mentor/${r.chatId}`));
    }
    inputRef.current?.focus();
  };
  const newChat = () => {
    if (chatId) router.push(withLocale(locale, "/mentor"));
    setDraft("");
    inputRef.current?.focus();
  };

  // открытый чат удалили (из сайдбара) — уйти на новый разговор
  useEffect(() => {
    const onDeleted = (e: Event) => {
      if ((e as CustomEvent<string>).detail === chatIdFromPath(window.location.pathname)) router.replace(withLocale(locale, "/mentor"));
    };
    window.addEventListener(CHAT_DELETED_EVENT, onDeleted);
    return () => window.removeEventListener(CHAT_DELETED_EVENT, onDeleted);
  }, [router, locale]);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(draft);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    // по настройке: Enter отправляет (Shift+Enter — новая строка) или только Ctrl/⌘+Enter
    if (sendWithCtrl ? e.ctrlKey || e.metaKey : !e.shiftKey) {
      e.preventDefault();
      void ask(draft);
    }
  };

  // ?q=… с главной: задать вопрос сразу и убрать его из адреса.
  // Черновик от кнопки «Спросить кота» только вставляется в поле — отправляет ученик.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    const timer = window.setTimeout(() => {
      if (q) {
        window.history.replaceState(null, "", window.location.pathname);
        void ask(q.slice(0, CHAT_MESSAGE_MAX));
        return;
      }
      const prefill = takeMentorDraft();
      if (!prefill) return;
      setDraft(prefill.slice(0, CHAT_MESSAGE_MAX));
      const el = inputRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- один раз при открытии
  }, []);

  const last = messages.at(-1);
  const mood: CatMood = loading ? "thinking" : state.status === "error" ? "oops" : last?.role === "assistant" ? "happy" : "idle";

  const shell = (children: ReactNode) => (
    <AppShell
      companion={false}
      title={t.meta.pages.mentor}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={me?.stats ?? null}
      courseId={projects.status === "ready" ? projects.data.courseId : null}
      onLogout={me ? logout : undefined}
      width="bleed"
    >
      {children}
    </AppShell>
  );

  const empty = messages.length === 0;
  const opening = chatId !== null && load.status === "loading";
  const failed = chatId !== null && load.status === "error" ? load.error : null;

  return shell(
    <section data-backdrop={look.backdrop} data-chat-text={look.text} aria-label={m.chatLabel} className="mentor-chat relative flex flex-1 flex-col">
      {/* полоска разговора: липнет под шапкой сайта; кот реагирует на вопрос, ответ и ошибку */}
      <div className="mentor-bar sticky top-16 z-20 lg:top-[72px]">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <CatMascot mood={mood} size={36} className="shrink-0" label={m.cat} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium text-ink">{current?.title ?? m.cat}</p>
            <p aria-live="polite" className="truncate text-xs text-ink-3">
              {loading ? m.sending : m.status}
            </p>
          </div>
          <MentorChatsSheet />
          {(!empty || chatId) && (
            <Tip label={m.clear} align="end">
              <button
                type="button"
                onClick={newChat}
                disabled={loading}
                aria-label={m.clear}
                className="grid size-9 place-items-center rounded-control text-ink-2 transition-colors hover:bg-sunken hover:text-ink disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <MessageCirclePlus className="size-[18px]" aria-hidden />
              </button>
            </Tip>
          )}
          <MentorPanel />
        </div>
        {!opening && !failed && <PinnedAnswers pinned={pinned} pending={pinning} onJump={jumpTo} onUnpin={(id) => void togglePin(id, false)} />}
      </div>

      <div role="log" aria-label={m.chatLabel} aria-busy={loading} className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-4 pb-6 sm:px-6">
        {opening ? (
          <div aria-busy className="flex flex-col gap-6 pt-2" aria-label={m.chatLoading}>
            {[0, 1].map((i) => (
              <div key={i} className="flex flex-col gap-3">
                <div className="ml-auto h-10 w-2/5 animate-pulse rounded-[20px] bg-sunken" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-sunken" />
                <div className="h-4 w-3/5 animate-pulse rounded bg-sunken" />
              </div>
            ))}
          </div>
        ) : failed ? (
          <div role="alert" className="my-auto flex flex-col items-center py-8 text-center">
            <CatMascot mood="oops" size={72} />
            <h2 className="mt-4 text-lg font-semibold text-ink">{failed.status === 404 ? m.chatMissing : m.chatLoadError}</h2>
            <p className="mt-1 max-w-md text-sm text-ink-3">{failed.message}</p>
            <div className="mt-5 flex gap-2">
              {failed.status !== 404 && (
                <Button variant="secondary" icon={<RotateCw className="size-4" />} onClick={retryLoad}>
                  {t.actions.retry}
                </Button>
              )}
              <Link href="/mentor" className="inline-flex h-10 items-center gap-2 rounded-control bg-primary px-4 text-sm font-medium text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                <MessageCirclePlus className="size-4" aria-hidden />
                {t.chats.newChat}
              </Link>
            </div>
          </div>
        ) : empty ? (
          <div className="my-auto flex flex-col items-center py-8 text-center">
            <CatMascot mood="happy" size={80} full outfit="cap" />
            <h2 className="mt-4 text-xl font-semibold text-balance text-ink sm:text-2xl">{m.hello}</h2>
            <p className="mt-2 max-w-lg text-pretty text-ink-2">{m.lead}</p>
            <div className="mt-7 grid w-full max-w-xl gap-2 sm:grid-cols-2">
              {m.suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void ask(q)}
                  className="rounded-card border border-line bg-surface/80 px-4 py-3 text-left text-sm text-ink-2 backdrop-blur transition-[border-color,background-color,color] duration-200 hover:border-primary hover:bg-primary-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="mt-6 flex max-w-md items-start gap-2 text-left text-sm text-ink-3">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
              {m.noSolution}
            </p>
          </div>
        ) : (
          <ol className="mentor-messages flex flex-col gap-6">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <li key={msg.id} id={`msg-${msg.id}`} className="group animate-msg-in flex scroll-mt-40 flex-col items-end gap-1">
                  <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-primary px-4 py-2.5 whitespace-pre-wrap text-on-primary sm:max-w-[75%]">
                    <span className="sr-only">{m.you}: </span>
                    {msg.text}
                  </p>
                  <MessageActions msg={msg} pending={false} />
                </li>
              ) : (
                <li key={msg.id} id={`msg-${msg.id}`} className="animate-msg-in -mx-2 flex scroll-mt-40 gap-3 rounded-card px-2 py-1">
                  <CatMascot mood="idle" size={30} followPointer={false} className="mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1 pt-1 text-ink">
                    <span className="sr-only">{m.cat}: </span>
                    {msg.source === "fallback" && (
                      <span title={m.offlineTitle} className="mb-2 inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-ink-3">
                        <WifiOff className="size-3" aria-hidden />
                        {m.offline}
                      </span>
                    )}
                    {msg.pinned && (
                      <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                        <Pin className="size-3" aria-hidden />
                        {m.pinned}
                      </span>
                    )}
                    <Markdown source={msg.text} compact />
                    <MessageActions msg={msg} pending={pinning.includes(msg.id)} onPin={(v) => void togglePin(msg.id, v)} />
                  </div>
                </li>
              ),
            )}
            {loading && (
              <li className="flex items-center gap-3" aria-hidden>
                <CatMascot mood="thinking" size={30} followPointer={false} className="shrink-0" />
                <span className="flex gap-1 px-1 py-2">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="typing-dot size-2 rounded-full bg-ink-3" style={{ animationDelay: `${i * 160}ms` }} />
                  ))}
                </span>
              </li>
            )}
          </ol>
        )}
      </div>

      {/* поле ввода «парит» внизу экрана; под ним мягко растворяется лента */}
      <form onSubmit={onSubmit} className="mentor-dock sticky bottom-[var(--mnav-h)] z-20 px-3 pt-8 pb-3 sm:px-6 sm:pb-5 lg:bottom-0">
        <div className="mx-auto w-full max-w-3xl">
          {state.status === "error" && (
            <div role="alert" className="mb-2 flex items-center gap-2 rounded-card border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
              <span className="min-w-0 flex-1">
                <b className="font-semibold">{m.errorTitle}.</b> {state.error.message}
              </span>
              <Button size="sm" variant="ghost" icon={<RotateCw className="size-4" />} onClick={() => void ask(state.failed)}>
                {t.actions.retry}
              </Button>
            </div>
          )}
          <div className="mentor-input-box flex items-end gap-2 rounded-[26px] border border-line bg-surface p-2 pl-4 transition-[border-color,box-shadow] focus-within:border-primary">
            <label htmlFor="mentor-input" className="sr-only">
              {m.inputLabel}
            </label>
            <textarea
              id="mentor-input"
              ref={inputRef}
              value={draft}
              maxLength={CHAT_MESSAGE_MAX}
              rows={1}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKey}
              placeholder={m.placeholder}
              className="mentor-input field-sizing-content max-h-48 min-h-10 flex-1 resize-none bg-transparent py-2 text-ink outline-none placeholder:text-ink-3"
            />
            <button
              type="submit"
              aria-label={loading ? m.sending : m.send}
              aria-busy={loading || undefined}
              disabled={!draft.trim() || loading}
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                draft.trim() && !loading ? "bg-primary text-on-primary hover:bg-primary-hover active:scale-95" : "bg-sunken text-ink-3",
                state.status === "error" && !loading && "ring-2 ring-danger/40",
              )}
            >
              {loading ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : <ArrowUp className="size-5" aria-hidden />}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-center gap-3 px-1 text-xs text-ink-3 sm:justify-between">
            <span className="text-center text-pretty sm:text-left">
              <Sparkles className="mr-1 inline size-3.5 align-[-2px] text-violet" aria-hidden />
              {disclaimer ?? m.disclaimer}
            </span>
            {draft.length > CHAT_MESSAGE_MAX * 0.8 ? (
              <span className="hidden shrink-0 sm:inline">{m.counter(draft.length, CHAT_MESSAGE_MAX)}</span>
            ) : (
              <span className="kbd-hint hidden shrink-0 sm:inline">{sendWithCtrl ? m.keysCtrl : m.keys}</span>
            )}
          </div>
        </div>
      </form>
    </section>,
  );
}
