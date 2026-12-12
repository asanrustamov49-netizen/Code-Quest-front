"use client";

import { Info, MessageCircleQuestion, ScanSearch, ShieldCheck } from "lucide-react";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import { SectionHeading } from "./SectionHeading";

const ICONS = [MessageCircleQuestion, ScanSearch, ShieldCheck];

/** Как помогает AI-наставник: пример диалога и три принципа. Пометка об ошибках AI — всегда. */
export function MentorSection() {
  const { t } = useI18n();
  const m = t.landing.mentor;
  return (
    <section aria-labelledby="mentor-title" id="mentor" className="scroll-mt-20 border-t border-line bg-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center">
        <figure aria-label={m.example} className="order-2 rounded-panel border border-line bg-surface p-5 shadow-raise sm:p-6 lg:order-1">
          <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-on-primary">{m.question}</p>
          <div className="mt-4 flex items-end gap-3">
            <CatMascot mood="thinking" size={44} followPointer={false} className="shrink-0" />
            <p className="rounded-2xl rounded-bl-md border border-line bg-paper px-4 py-2.5 text-sm leading-relaxed text-ink-2">
              {m.answerStart} <code className="rounded bg-sunken px-1 py-0.5 font-mono text-[13px] text-ink">console.log</code>. {m.answerEnd}
            </p>
          </div>
          <figcaption className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-xs text-ink-3">
            <Info className="size-3.5 shrink-0" aria-hidden />
            {m.disclaimer}
          </figcaption>
        </figure>

        <div className="order-1 lg:order-2">
          <SectionHeading id="mentor-title" title={m.title}>
            {m.text}
          </SectionHeading>
          <ul className="mt-8 flex flex-col gap-5">
            {m.points.map((point, i) => {
              const Icon = ICONS[i];
              return (
                <li key={point.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-control bg-violet-soft text-violet">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold text-ink">{point.title}</h3>
                    <p className="mt-0.5 text-ink-2">{point.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
