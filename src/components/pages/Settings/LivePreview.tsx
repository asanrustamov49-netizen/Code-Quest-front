"use client";

import { Check, Flame, Play } from "lucide-react";
import { CatMascot } from "@/components/ui/CatMascot";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { Appearance } from "@/hooks/settings/useAppearance";

/**
 * Маленькое окно приложения на настоящих токенах темы: меняете тему, цвет или размер
 * текста — превью перекрашивается сразу, вместе со всем сайтом.
 */
export function LivePreview({ appearance }: { appearance: Appearance }) {
  const { t } = useI18n();
  const pv = t.settings.preview;
  return (
    <figure
      aria-label={pv.label}
      className="overflow-hidden rounded-panel border border-line bg-paper shadow-[0_20px_44px_-28px_rgb(20_30_80/0.45)] transition-colors duration-500"
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-surface px-3 py-2">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-ink-3">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          {pv.label}
        </span>
      </div>
      <div className="grid grid-cols-[92px_minmax(0,1fr)] sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="flex flex-col gap-1 border-r border-line bg-surface p-2">
          {pv.nav.map((label, i) => (
            <span
              key={label}
              className={
                i === 1
                  ? "truncate rounded-[8px] bg-[image:var(--g-brand)] px-2 py-1.5 text-[11px] font-medium text-white"
                  : "truncate rounded-[8px] px-2 py-1.5 text-[11px] text-ink-2"
              }
            >
              {label}
            </span>
          ))}
        </div>
        <div className="relative flex min-w-0 flex-col gap-3 p-3 sm:p-4">
          {appearance.wash === "on" && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)]" />}
          <div className="relative min-w-0 rounded-card border border-line bg-surface p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-ink">{pv.lesson}</p>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary">
                <Flame className="size-3" aria-hidden />
                +20 XP
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-3">{pv.progress}</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sunken">
              <div className="h-full w-3/4 rounded-full bg-[image:var(--g-brand)]" />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-success">
                <Check className="size-3.5" aria-hidden />
                {pv.tests}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-control bg-[image:var(--g-brand)] px-3 py-1.5 text-xs font-medium text-white">
                <Play className="size-3" aria-hidden />
                {pv.button}
              </span>
            </div>
          </div>
          {appearance.cat === "on" && (
            <div className="relative flex items-end gap-2">
              <CatMascot mood="thinking" size={40} className="shrink-0" />
              <p className="min-w-0 rounded-card rounded-bl-[4px] border border-line bg-surface px-3 py-2 text-xs leading-relaxed text-ink-2">{pv.hint}</p>
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
