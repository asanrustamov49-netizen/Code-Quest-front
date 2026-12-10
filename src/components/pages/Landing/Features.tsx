"use client";

import { BookOpen, Check, X } from "lucide-react";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";

/** Три возможности, каждая со своей иллюстрацией (без кода): урок, проверка задания, кот-наставник. */
export function Features() {
  const { t } = useI18n();
  const f = t.landing.features;
  const art = [<LessonArt key="l" />, <CheckArt key="c" labels={f.checks} />, <ChatArt key="m" q={f.chatQ} a={f.chatA} />];
  return (
    <section aria-labelledby="features-title" id="features" className="scroll-mt-20 bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 id="features-title" className="text-center text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">
          {f.title}
        </h2>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {f.items.map((item, i) => (
            <li key={item.title} className="group flex flex-col overflow-hidden rounded-panel border border-line bg-surface shadow-raise transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
              <div aria-hidden className="relative grid h-48 place-items-center overflow-hidden border-b border-line">
                <div className={cn("absolute inset-0 opacity-80", i === 1 ? "bg-[linear-gradient(135deg,var(--c-success-soft),transparent_70%)]" : "bg-[image:var(--g-wash)]")} />
                <div className="relative">{art[i]}</div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-pretty text-ink-2">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Карточка урока: заголовок-полоски и прогресс. */
function LessonArt() {
  return (
    <div className="w-56 rotate-[-3deg] rounded-card border border-line bg-surface p-4 shadow-[0_14px_30px_-16px_var(--c-shadow)] transition-transform duration-500 group-hover:rotate-0">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-control bg-primary-soft text-primary">
          <BookOpen className="size-4" />
        </span>
        <span className="h-2.5 w-24 rounded-full bg-ink/15" />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <span className="h-2 w-full rounded-full bg-ink/10" />
        <span className="h-2 w-5/6 rounded-full bg-ink/10" />
        <span className="h-2 w-2/3 rounded-full bg-ink/10" />
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sunken">
        <span className="block h-full w-3/5 rounded-full bg-[image:var(--g-brand)]" />
      </div>
    </div>
  );
}

/** Результат проверки: два примера прошли, один — нет. */
function CheckArt({ labels }: { labels: string[] }) {
  return (
    <ul className="flex w-56 flex-col gap-2">
      {labels.map((label, i) => {
        const ok = i < 2;
        return (
          <li key={label} className="flex items-center gap-3 rounded-control border border-line bg-surface px-3 py-2.5 shadow-sm" style={{ transform: `translateX(${(i - 1) * 10}px)` }}>
            <span className={cn("grid size-6 place-items-center rounded-full", ok ? "bg-success text-on-primary" : "bg-danger-soft text-danger")}>
              {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
            </span>
            <span className="text-sm font-medium text-ink">{label}</span>
            <span className={cn("ml-auto h-2 w-10 rounded-full", ok ? "bg-success/30" : "bg-danger/25")} />
          </li>
        );
      })}
    </ul>
  );
}

/** Диалог с котом: вопрос ученика и подсказка. */
function ChatArt({ q, a }: { q: string; a: string }) {
  return (
    <div className="flex w-60 flex-col gap-2">
      <p className="self-end rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm text-on-primary">{q}</p>
      <div className="flex items-end gap-2">
        <CatMascot mood="thinking" size={40} followPointer={false} className="shrink-0" />
        <p className="rounded-2xl rounded-bl-md border border-line bg-surface px-3 py-2 text-sm text-ink-2 shadow-sm">{a}</p>
      </div>
    </div>
  );
}
