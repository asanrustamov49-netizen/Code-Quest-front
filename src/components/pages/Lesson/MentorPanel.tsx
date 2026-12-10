"use client";

import { CircleAlert, Info, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import type { MentorAnswer, MentorThread } from "@/hooks/mentor/useMentor";
import { cn } from "@/utils/cn";
import { Markdown } from "./Markdown";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = {
  thread: MentorThread;
  /** Подпись контекста: «Задание 2: напишите код» или «Теория урока». */
  context: string;
  onClose: () => void;
  /** `aside` — колонка рядом с уроком (широкий экран), `sheet` — окно поверх урока. */
  variant: "aside" | "sheet";
};

function HintLevel({ level }: { level: number }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} className={cn("h-1.5 w-3 rounded-full", n <= level ? "bg-sky" : "bg-line")} />
        ))}
      </span>
      {t.lesson.mentor.level(level)}
    </span>
  );
}

function Answer({ answer }: { answer: MentorAnswer }) {
  const { t } = useI18n();
  const m = t.lesson.mentor;
  return (
    <article className="flex flex-col gap-2.5 rounded-card border border-line bg-surface p-4">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 className="text-sm font-semibold text-ink">{m.answerTitle[answer.action]}</h3>
        {answer.level !== null && <HintLevel level={answer.level} />}
        {answer.source === "fallback" && (
          <Badge className="ml-auto" title={m.offlineTitle}>
            {m.offline}
          </Badge>
        )}
      </header>
      <Markdown source={answer.text} compact />
    </article>
  );
}

/** Панель AI-наставника: ответы по заданию или теории, состояние запроса и обязательная пометка про ошибки AI. */
export function MentorPanel({ thread, context, onClose, variant }: Props) {
  const { t } = useI18n();
  const m = t.lesson.mentor;
  const rootRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const disclaimer = thread.answers.at(-1)?.disclaimer ?? m.disclaimer;
  const count = thread.answers.length;
  // Нижняя панель на телефоне: 60% высоты, чтобы задание над ней оставалось видно; ручка разворачивает до 90%.
  const [expanded, setExpanded] = useState(false);
  const handleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const returnTo = document.activeElement as HTMLElement | null;
    // Из двух вариантов панели виден один (другой скрыт CSS) — фокус переводится только в видимый.
    if (root?.offsetParent !== null) closeRef.current?.focus({ preventScroll: true });
    // Телефон: карточку задания, из которой открыли наставника, — к верху экрана, над нижней панелью.
    if (variant === "sheet" && root?.offsetParent !== null && window.matchMedia("(max-width: 639px)").matches) {
      const card = returnTo?.closest("li, section");
      const top = card?.getBoundingClientRect().top;
      if (top !== undefined) window.scrollBy({ top: top - 72, behavior: "instant" });
    }
    return () => {
      // К моменту очистки панель уже снята из DOM, и фокус с неё падает на body.
      const active = document.activeElement;
      const lost = !active || active === document.body || root?.contains(active);
      if (returnTo?.isConnected && lost) returnTo.focus({ preventScroll: true });
    };
    // Эффект один раз при открытии: вариант панели не меняется, пока она открыта.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Новый ответ (или ожидание) — показать с его начала: длинный ответ читается сверху.
    const list = listRef.current;
    const last = list?.lastElementChild as HTMLElement | null | undefined;
    if (list && last) list.scrollTo({ top: last.offsetTop - list.offsetTop - 16, behavior: "smooth" });
  }, [count, thread.pending]);

  const panel = (
    <section
      ref={rootRef}
      aria-labelledby={`mentor-title-${variant}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
        // Окно поверх урока модальное: Tab ходит только по самой панели.
        if (event.key === "Tab" && variant === "sheet") {
          const items = [handleRef.current, closeRef.current, listRef.current].filter(
            (el): el is HTMLButtonElement | HTMLDivElement => el !== null && el.offsetParent !== null,
          );
          const index = items.indexOf(document.activeElement as HTMLButtonElement | HTMLDivElement);
          event.preventDefault();
          items[(index + (event.shiftKey ? items.length - 1 : 1)) % items.length]?.focus();
        }
      }}
      className={cn(
        "flex min-h-0 flex-col overflow-hidden border border-line bg-paper",
        variant === "aside"
          ? "sticky top-22 max-h-[calc(100dvh-7rem)] rounded-card shadow-raise"
          : cn(
              "w-full rounded-t-panel border-b-0 shadow-[0_-8px_30px_var(--c-shadow)]",
              expanded ? "h-[90dvh]" : "h-[60dvh]",
              "sm:h-full sm:w-[26rem] sm:max-w-full sm:rounded-none sm:rounded-l-panel sm:border-b sm:border-r-0",
            ),
      )}
    >
      {variant === "sheet" && (
        <button
          ref={handleRef}
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? m.collapse : m.expand}
          aria-expanded={expanded}
          className="grid h-6 w-full shrink-0 place-items-center bg-surface sm:hidden"
        >
          <span aria-hidden className="h-1 w-10 rounded-full bg-line-strong" />
        </button>
      )}
      <header className={cn("flex items-center gap-3 border-b border-line bg-surface px-4", variant === "sheet" ? "pb-3 sm:pt-3" : "py-3")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-control bg-sky-soft text-sky" aria-hidden>
          <Sparkles className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`mentor-title-${variant}`} className="font-semibold leading-tight text-ink">
            {m.title}
          </h2>
          <p className="truncate text-sm text-ink-3">{context}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={m.close}
          className="grid size-9 shrink-0 place-items-center rounded-control text-ink-2 hover:bg-sunken hover:text-ink"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <p className="flex items-start gap-2 border-b border-line bg-sky-soft/60 px-4 py-2.5 text-sm text-ink-2">
        <Info className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden />
        {disclaimer}
      </p>

      <div
        ref={listRef}
        tabIndex={0}
        aria-live="polite"
        aria-label={m.answersLabel}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-paper p-4 focus-visible:outline-offset-[-2px]"
      >
        {count === 0 && !thread.pending && !thread.failed && (
          <p className="text-sm text-ink-2">{m.empty}</p>
        )}
        {thread.answers.map((answer) => (
          <Answer key={answer.id} answer={answer} />
        ))}
        {thread.pending && (
          <div className="flex flex-col gap-2.5 rounded-card border border-dashed border-line-strong bg-surface p-4" aria-busy="true">
            <p className="text-sm text-ink-2">{m.pending[thread.pending]}</p>
            <div className="h-2.5 w-11/12 animate-pulse rounded bg-line" />
            <div className="h-2.5 w-3/4 animate-pulse rounded bg-line" />
          </div>
        )}
        {thread.failed && (
          <p role="alert" className="flex items-start gap-2 rounded-card border border-danger/40 bg-danger-soft p-3 text-sm text-danger">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {thread.failed.error.message}
          </p>
        )}
      </div>
    </section>
  );

  if (variant === "aside") return panel;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="mentor-title-sheet" className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end xl:hidden">
      {/* На телефоне без затемнения: задание над панелью остаётся видно; нажатие по нему закрывает панель. */}
      <div aria-hidden className="absolute inset-0 sm:bg-scrim" onClick={onClose} />
      <div className="relative flex w-full justify-center animate-toast-in sm:w-auto sm:justify-end">{panel}</div>
    </div>
  );
}
