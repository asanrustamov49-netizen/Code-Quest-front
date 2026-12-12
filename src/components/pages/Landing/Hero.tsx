"use client";

import { Check } from "lucide-react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { AuthCtas } from "./AuthCtas";
import { HeroScene } from "./HeroScene";

/** Первый экран: коротко, что это, действие и иллюстрация вместо кода. Виден сразу из HTML — без ожидания скриптов. */
export function Hero() {
  const { t } = useI18n();
  const l = t.landing;
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)] opacity-60" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pt-20 lg:pb-24">
        <div className="hero-in min-w-0">
          <h1 className="max-w-xl text-[2.5rem] leading-[1.06] font-semibold tracking-[-0.03em] [overflow-wrap:break-word] text-ink sm:text-[3.25rem] lg:text-[3rem] xl:text-[3.6rem]">
            {l.heroTitle}
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-2">{l.heroText}</p>
          <AuthCtas className="mt-8" />
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-3">
            {l.heroFacts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <Check className="size-4 text-primary" aria-hidden />
                {fact}
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-in min-w-0 [animation-delay:120ms]">
          <HeroScene />
        </div>
      </div>
    </section>
  );
}
