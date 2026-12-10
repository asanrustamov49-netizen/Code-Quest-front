"use client";

import { useEffect, useState } from "react";
import { CatMascot, type CatMood } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { CatEvent } from "@/hooks/ui/useCatBuddy";
import { cn } from "@/utils/cn";

type Props = { event: CatEvent; n: number; mood: CatMood };

function usePhrase({ event, n }: Pick<Props, "event" | "n">) {
  const { t } = useI18n();
  const list = t.lesson.cat[event];
  return list[n % list.length];
}

/** Кот в боковой колонке урока (широкий экран): всегда виден, фраза меняется по событиям. */
export function LessonCatCard({ event, n, mood }: Props) {
  const { t } = useI18n();
  const phrase = usePhrase({ event, n });
  return (
    <div className="flex items-end gap-3 rounded-card border border-line bg-surface p-3 shadow-raise">
      <CatMascot key={n} full size={56} mood={mood} outfit={event === "lessonDone" ? "cap" : "none"} label={t.lesson.cat.label} className="shrink-0" />
      <p role="status" aria-live="polite" className="min-w-0 rounded-card rounded-bl-[4px] bg-sunken px-3 py-2 text-sm leading-snug text-ink-2">
        {phrase}
      </p>
    </div>
  );
}

/**
 * Кот в углу экрана (телефон и планшет): маленький, не закрывает редактор. Фраза всплывает
 * на событие и прячется через 6 с; нажатие на кота показывает её снова.
 */
export function LessonCatFloat({ event, n, mood, hidden }: Props & { hidden: boolean }) {
  const { t } = useI18n();
  const phrase = usePhrase({ event, n });
  const [open, setOpen] = useState(true);
  const [seen, setSeen] = useState(n);

  // Новое событие — фраза снова видна (сравнение при рендере, без эффекта).
  if (seen !== n) {
    setSeen(n);
    setOpen(true);
  }

  useEffect(() => {
    if (!open || event === "sleep") return;
    const timer = window.setTimeout(() => setOpen(false), 6000);
    return () => window.clearTimeout(timer);
  }, [open, n, event]);

  if (hidden) return null;
  return (
    <div className="pointer-events-none fixed right-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex items-end gap-2 lg:right-6 lg:bottom-6 xl:hidden">
      <p
        role="status"
        aria-live="polite"
        className={cn(
          "max-w-52 rounded-card rounded-br-[4px] border border-line bg-surface px-3 py-2 text-sm leading-snug text-ink-2 shadow-raise transition-[opacity,transform] duration-300",
          open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
        )}
      >
        {phrase}
      </p>
      <button
        type="button"
        aria-label={open ? t.lesson.cat.hide : t.lesson.cat.show}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="pointer-events-auto rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <CatMascot key={n} full size={48} mood={mood} outfit={event === "lessonDone" ? "cap" : "none"} />
      </button>
    </div>
  );
}
