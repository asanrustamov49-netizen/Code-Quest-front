"use client";

import { CatMascot, type CatMood } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";

const MOODS: CatMood[] = ["happy", "thinking", "oops", "cheer", "sleep"];

/** Полоса-иллюстрация: кот-наставник в пяти эмоциях — что он делает во время урока. Минимум текста. */
export function CatBand() {
  const { t } = useI18n();
  const b = t.landing.catBand;
  return (
    <section aria-labelledby="cats-title" id="cats" className="relative scroll-mt-20 overflow-hidden border-b border-line">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)] opacity-60" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <h2 id="cats-title" className="text-center text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">
          {b.title}
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {MOODS.map((mood, i) => (
            <li
              key={mood}
              className="group flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-3 pt-6 pb-5 text-center transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0 last:max-sm:col-span-2"
            >
              <CatMascot mood={mood} size={96} full outfit={mood === "cheer" ? "cap" : "none"} followPointer={false} />
              <p className="text-sm font-medium text-ink">{b.items[i]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
