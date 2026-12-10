"use client";

import { X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import { COMPANION_MOOD, emitCat, useCatCompanion } from "@/hooks/ui/useCatCompanion";
import { cn } from "@/utils/cn";

const HIDDEN_KEY = "codequest.companion";
const SLEEP_MS = 60_000;
const BUBBLE_MS = 5_000;
const hiddenListeners = new Set<() => void>();

function readHidden() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === "hidden";
  } catch {
    return false;
  }
}
function setHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(HIDDEN_KEY, "hidden");
    else localStorage.removeItem(HIDDEN_KEY);
  } catch {
    // приватный режим
  }
  hiddenListeners.forEach((l) => l());
}
function subscribeHidden(onChange: () => void) {
  hiddenListeners.add(onChange);
  return () => hiddenListeners.delete(onChange);
}

/**
 * Кот-компаньон в углу каждой страницы кабинета: думает во время проверки, радуется верному
 * ответу, огорчается ошибке, празднует урок, проект, уровень и награду, засыпает без дела.
 * Фраза всплывает на 5 с; нажатие на кота — погладить. Можно спрятать — выбор запоминается.
 */
export function CatCompanion() {
  const { t } = useI18n();
  const c = t.companion;
  const { event, n } = useCatCompanion();
  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => true);
  const [bubbleFor, setBubbleFor] = useState(-1);
  const open = bubbleFor === n && n > 0;
  const mood = open || event === "sleep" || event === "checking" ? COMPANION_MOOD[event] : "idle";
  const list = c.phrases[event];
  const phrase = list[n % list.length];

  // приветствие — один раз за сессию вкладки
  useEffect(() => {
    if (hidden || sessionStorage.getItem("codequest.companionHello")) return;
    sessionStorage.setItem("codequest.companionHello", "1");
    const timer = window.setTimeout(() => emitCat("hello"), 1200);
    return () => window.clearTimeout(timer);
  }, [hidden]);

  // каждое событие — показать фразу на время
  useEffect(() => {
    if (n === 0) return;
    const show = window.setTimeout(() => setBubbleFor(n), 0);
    const hide = window.setTimeout(() => setBubbleFor((v) => (v === n ? -1 : v)), event === "checking" ? 15_000 : BUBBLE_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [n, event]);

  // без действий минуту — засыпает; любое действие — просыпается
  useEffect(() => {
    let timer = window.setTimeout(() => emitCat("sleep"), SLEEP_MS);
    let asleep = event === "sleep";
    const onActivity = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => emitCat("sleep"), SLEEP_MS);
      if (asleep) {
        asleep = false;
        emitCat("wake");
      }
    };
    const events = ["keydown", "pointerdown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, onActivity));
    };
  }, [event]);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        aria-label={c.show}
        title={c.show}
        className="fixed right-3 bottom-[84px] z-30 grid size-11 place-items-center rounded-full border border-line bg-surface opacity-70 shadow-raise transition-[opacity,transform] duration-200 hover:scale-105 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:right-5 lg:bottom-5"
      >
        <CatMascot mood="sleep" size={30} followPointer={false} />
      </button>
    );
  }

  return (
    <div className="pointer-events-none fixed right-3 bottom-[80px] z-30 flex items-end gap-2 lg:right-5 lg:bottom-4">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "companion-bubble pointer-events-auto relative mb-10 max-w-[min(260px,calc(100vw-110px))] rounded-card rounded-br-[4px] border border-line bg-surface py-2.5 pr-8 pl-3.5 text-sm leading-snug text-ink-2 shadow-[0_14px_34px_-14px_var(--c-shadow)]",
          open ? "companion-bubble-in" : "companion-bubble-out",
        )}
      >
        {open && phrase}
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label={c.hide}
          title={c.hide}
          tabIndex={open ? 0 : -1}
          className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </div>
      <button
        type="button"
        onClick={() => emitCat("pet")}
        aria-label={c.pet}
        title={c.label}
        className="companion-cat pointer-events-auto rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <CatMascot mood={mood} size={58} full outfit={event === "lessonDone" || event === "projectDone" || event === "levelUp" ? "cap" : "none"} />
      </button>
    </div>
  );
}
