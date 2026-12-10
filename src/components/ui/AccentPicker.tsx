"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import { APPEARANCE_OPTIONS, type Appearance } from "@/hooks/settings/useAppearance";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";

type Accent = Appearance["accent"];

/** Образцы цвета акцента (сами цвета темы — в globals.css, [data-accent]). */
export const ACCENT_SWATCH: Record<Accent, string> = {
  cobalt: "linear-gradient(135deg,#0a78b8,#2447d6 55%,#6a3fe6)",
  violet: "linear-gradient(135deg,#5b36d6,#a21caf)",
  teal: "linear-gradient(135deg,#0f766e,#0369a1)",
  rose: "linear-gradient(135deg,#be185d,#c2410c)",
  amber: "linear-gradient(135deg,#b45309,#be123c)",
  forest: "linear-gradient(135deg,#15803d,#0e7490)",
  sky: "linear-gradient(135deg,#0369a1,#4f46e5)",
  grape: "linear-gradient(135deg,#7e22ce,#db2777)",
  slate: "linear-gradient(135deg,#475569,#2447d6)",
};

/**
 * Компактный выбор палитры кружками. `null` — «как на сайте» (первый кружок, пустой с обводкой).
 * Используется в окне кота-наставника и в настройках «Палитра разделов».
 */
export function AccentPicker({ label, value, onChange, siteLabel }: { label: string; value: Accent | null; onChange: (v: Accent | null) => void; siteLabel: string }) {
  const { t } = useI18n();
  const name = useId();
  const options: (Accent | null)[] = [null, ...APPEARANCE_OPTIONS.accent];
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((accent) => {
        const checked = value === accent;
        const text = accent ? t.profile.appearance.accent[accent] : siteLabel;
        return (
          <label key={accent ?? "site"} title={text} className="group relative cursor-pointer rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
            <input type="radio" name={name} aria-label={text} checked={checked} onChange={() => onChange(accent)} className="sr-only" />
            <span
              aria-hidden
              className={cn(
                "grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-surface transition-transform duration-200 group-hover:scale-110 motion-reduce:group-hover:scale-100",
                accent ? "" : "border border-dashed border-line-strong bg-sunken text-[10px] font-medium text-ink-3",
                checked ? "ring-2 ring-ink" : "",
              )}
              style={accent ? { background: ACCENT_SWATCH[accent] } : undefined}
            >
              {checked ? <Check className={cn("size-4", accent ? "text-white" : "text-ink")} strokeWidth={3} /> : accent ? null : "A"}
            </span>
          </label>
        );
      })}
    </div>
  );
}
