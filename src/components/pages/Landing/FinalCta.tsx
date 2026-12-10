"use client";

import { CatMascot } from "@/components/ui/CatMascot";
import { AuthCtas } from "./AuthCtas";
import { useI18n } from "@/hooks/i18n/useI18n";

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="cta-title" className="border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid overflow-hidden rounded-panel border border-line bg-surface shadow-raise md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="flex flex-col items-start gap-6 p-6 sm:p-10">
            <div>
              <h2 id="cta-title" className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {t.landing.final.title}
              </h2>
              <p className="mt-3 max-w-md text-lg text-ink-2">{t.landing.final.text}</p>
            </div>
            <AuthCtas secondary={false} />
          </div>
          <div aria-hidden className="relative hidden place-items-center overflow-hidden border-l border-line md:grid">
            <div className="absolute inset-0 bg-[image:var(--g-wash)]" />
            <div className="absolute size-48 rounded-full bg-[image:var(--g-brand)] opacity-20 blur-2xl" />
            <CatMascot mood="happy" size={150} full followPointer={false} className="relative" />
          </div>
        </div>
      </div>
    </section>
  );
}
