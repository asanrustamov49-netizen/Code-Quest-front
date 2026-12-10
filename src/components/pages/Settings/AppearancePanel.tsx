"use client";

import { BadgeCheck, Check, Code2, Contrast, Keyboard, Lightbulb, Link2, Monitor, Moon, PawPrint, Palette, RotateCcw, SendHorizontal, Snowflake, Sparkles, Square, Sun, Wand2 } from "lucide-react";
import { SnowOptions } from "@/components/layout/SnowOptions";
import { useId, useState, type ReactNode } from "react";
import { ACCENT_SWATCH as SWATCH, AccentPicker } from "@/components/ui/AccentPicker";
import { Button } from "@/components/ui/Button";
import { APPEARANCE_OPTIONS, useAppearance, type Appearance } from "@/hooks/settings/useAppearance";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useMentorLook } from "@/hooks/mentor/useMentorLook";
import { PAGE_KEYS, resetPagePalettes, usePagePalette } from "@/hooks/settings/usePagePalette";
import { cn } from "@/utils/cn";
import { LivePreview } from "./LivePreview";

/** Миниатюры тем рисуют саму тему, поэтому цвета здесь буквальные, а не токены. */
const THUMB = {
  light: { bg: "#f3f5fa", card: "#ffffff", line: "#dfe4ef", bar: "#2447d6", text: "#c8d0e0" },
  dark: { bg: "#0d1117", card: "#151b23", line: "#2a313b", bar: "#8098ff", text: "#3a424e" },
};
const THEME_ICON = { system: Monitor, light: Sun, dark: Moon } as const;

function Thumb({ mode }: { mode: "light" | "dark" }) {
  const c = THUMB[mode];
  return (
    <svg viewBox="0 0 120 72" className="block h-auto w-full" aria-hidden>
      <rect width="120" height="72" fill={c.bg} />
      <rect x="0" y="0" width="28" height="72" fill={c.card} />
      <rect x="6" y="10" width="16" height="5" rx="2.5" fill={c.bar} />
      <rect x="6" y="21" width="14" height="4" rx="2" fill={c.text} />
      <rect x="6" y="30" width="12" height="4" rx="2" fill={c.text} />
      <rect x="36" y="10" width="76" height="36" rx="6" fill={c.card} stroke={c.line} />
      <rect x="44" y="18" width="40" height="5" rx="2.5" fill={c.text} />
      <rect x="44" y="28" width="56" height="4" rx="2" fill={c.line} />
      <rect x="44" y="28" width="38" height="4" rx="2" fill={c.bar} />
      <rect x="80" y="54" width="32" height="10" rx="5" fill={c.bar} />
    </svg>
  );
}

function Group({ label, children }: { label: string; children: (labelId: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2.5">
      <p id={id} className="text-sm font-medium text-ink">
        {label}
      </p>
      {children(id)}
    </div>
  );
}

/** Карточка-вариант (radio): кликабельна целиком, выбранная — с рамкой акцента и галочкой. */
function Choice({ name, label, checked, onSelect, children, className }: { name: string; label: string; checked: boolean; onSelect: () => void; children: ReactNode; className?: string }) {
  return (
    <label
      className={cn(
        "group relative cursor-pointer rounded-card border bg-surface transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus motion-reduce:hover:translate-y-0",
        checked ? "border-primary shadow-[0_0_0_3px_var(--c-primary-soft)]" : "border-line hover:border-line-strong",
        className,
      )}
    >
      <input type="radio" name={name} value={label} aria-label={label} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-white transition-[opacity,transform] duration-200",
          checked ? "scale-100 opacity-100" : "scale-50 opacity-0",
        )}
      >
        <Check className="size-3.5" />
      </span>
    </label>
  );
}

function Switch({ icon, label, hint, checked, onChange }: { icon: ReactNode; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-primary-soft text-primary">{icon}</span>
      <div className="min-w-0 flex-1">
        <p id={id} className="text-sm font-medium text-ink">
          {label}
        </p>
        <p className="text-sm text-ink-3">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          checked ? "bg-[image:var(--g-brand)]" : "bg-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}

/** Группа переключателей: заголовок с пояснением и строки в одной карточке. */
function SwitchGroup({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2.5">
      <div>
        <h3 id={id} className="text-sm font-medium text-ink">
          {title}
        </h3>
        <p className="text-sm text-ink-3">{note}</p>
      </div>
      {/* строки в две колонки; линии между ними — фоном в зазоре 1px; нечётная последняя — на всю ширину */}
      <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-2 [&>*]:bg-surface md:[&>*:last-child:nth-child(odd)]:col-span-2">
        {children}
      </div>
    </section>
  );
}

/** Оформление: живое превью, тема карточками, цвет образцами, размер текста и переключатели. */
export function AppearancePanel() {
  const { t } = useI18n();
  const ap = t.profile.appearance;
  const hints = t.settings.hints;
  const { appearance, set, reset, isDefault } = useAppearance();
  const { palettes, set: setPalette } = usePagePalette();
  const mentorLook = useMentorLook();
  const pristine = isDefault && Object.keys(palettes).length === 0 && mentorLook.isDefault;
  const [resetDone, setResetDone] = useState(false);
  const name = useId();
  const change = <K extends keyof Appearance>(key: K, v: Appearance[K]) => {
    setResetDone(false);
    set(key, v);
  };

  const st = t.settings;
  const sw = (key: "corners" | "contrast" | "links" | "codewrap" | "kbd" | "send") => ({ label: st.switches[key], hint: hints[key] });

  return (
    <div className="flex flex-col gap-8">
      {/* превью рядом с выбором темы и цвета: на широком экране липнет, пока листаете варианты */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:items-start">
        <div className="xl:sticky xl:top-24">
          <LivePreview appearance={appearance} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">

          <Group label={ap.theme.label}>
            {(labelId) => (
              <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-3 gap-3">
                {(["system", "light", "dark"] as const).map((mode) => {
                  const Icon = THEME_ICON[mode];
                  return (
                    <Choice key={mode} name={`${name}-theme`} label={ap.theme[mode]} checked={appearance.theme === mode} onSelect={() => change("theme", mode)} className="overflow-hidden">
                      <span className="block border-b border-line">
                        {mode === "system" ? (
                          <span className="relative block">
                            <Thumb mode="light" />
                            <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
                              <Thumb mode="dark" />
                            </span>
                          </span>
                        ) : (
                          <Thumb mode={mode} />
                        )}
                      </span>
                      <span className="flex items-center gap-2 px-3 py-2.5 text-sm leading-tight text-ink">
                        <Icon className="size-4 shrink-0 text-ink-3" aria-hidden />
                        <span className="min-w-0">{ap.theme[mode]}</span>
                      </span>
                    </Choice>
                  );
                })}
              </div>
            )}
          </Group>

          <Group label={ap.accent.label}>
            {(labelId) => (
              /* 9 цветов — сетка 3×3 компактных строк: кружок и название, выбранный — с галочкой в кружке */
              <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {APPEARANCE_OPTIONS.accent.map((accent) => {
                  const checked = appearance.accent === accent;
                  return (
                    <label
                      key={accent}
                      className={cn(
                        "flex h-11 cursor-pointer items-center gap-2 rounded-control border px-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
                        checked ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-line-strong",
                      )}
                    >
                      <input type="radio" name={`${name}-accent`} aria-label={ap.accent[accent]} checked={checked} onChange={() => change("accent", accent)} className="sr-only" />
                      <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full" style={{ background: SWATCH[accent] }}>
                        {checked && <Check className="size-3 text-white" strokeWidth={3} />}
                      </span>
                      <span className={cn("min-w-0 truncate text-sm", checked ? "font-medium text-ink" : "text-ink-2")}>{ap.accent[accent]}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </Group>

          <Group label={ap.text.label}>
            {(labelId) => (
              <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-3 gap-3">
                {(["sm", "md", "lg"] as const).map((size, i) => (
                  <Choice key={size} name={`${name}-text`} label={ap.text[size]} checked={appearance.text === size} onSelect={() => change("text", size)}>
                    <span className="flex flex-col items-start gap-1 p-3">
                      <span aria-hidden className="font-semibold leading-none text-ink" style={{ fontSize: [16, 21, 27][i] }}>
                        Aa
                      </span>
                      <span className="text-sm text-ink-2">{ap.text[size]}</span>
                    </span>
                  </Choice>
                ))}
              </div>
            )}
          </Group>

        </div>
      </div>

      <div className="flex flex-col gap-6">
        <SwitchGroup title={st.groups.look.title} note={st.groups.look.note}>
          <Switch icon={<Sparkles className="size-[18px]" aria-hidden />} label={ap.wash.label} hint={hints.wash} checked={appearance.wash === "on"} onChange={(v) => change("wash", v ? "on" : "off")} />
          <Switch icon={<BadgeCheck className="size-[18px]" aria-hidden />} label={ap.brand.label} hint={hints.brand} checked={appearance.brand === "live"} onChange={(v) => change("brand", v ? "live" : "fixed")} />
          <Switch icon={<Square className="size-[18px]" aria-hidden />} {...sw("corners")} checked={appearance.corners === "soft"} onChange={(v) => change("corners", v ? "soft" : "sharp")} />
        </SwitchGroup>
        <SwitchGroup title={st.groups.reading.title} note={st.groups.reading.note}>
          <Switch icon={<Wand2 className="size-[18px]" aria-hidden />} label={ap.motion.label} hint={hints.motion} checked={appearance.motion === "full"} onChange={(v) => change("motion", v ? "full" : "reduce")} />
          <Switch icon={<Contrast className="size-[18px]" aria-hidden />} {...sw("contrast")} checked={appearance.contrast === "high"} onChange={(v) => change("contrast", v ? "high" : "normal")} />
          <Switch icon={<Link2 className="size-[18px]" aria-hidden />} {...sw("links")} checked={appearance.links === "underline"} onChange={(v) => change("links", v ? "underline" : "plain")} />
        </SwitchGroup>
        <SwitchGroup title={st.groups.work.title} note={st.groups.work.note}>
          <Switch icon={<PawPrint className="size-[18px]" aria-hidden />} label={ap.cat.label} hint={hints.cat} checked={appearance.cat === "on"} onChange={(v) => change("cat", v ? "on" : "off")} />
          <Switch icon={<SendHorizontal className="size-[18px]" aria-hidden />} {...sw("send")} checked={appearance.send === "enter"} onChange={(v) => change("send", v ? "enter" : "ctrl")} />
          <Switch icon={<Keyboard className="size-[18px]" aria-hidden />} {...sw("kbd")} checked={appearance.kbd === "on"} onChange={(v) => change("kbd", v ? "on" : "off")} />
          <Switch icon={<Code2 className="size-[18px]" aria-hidden />} {...sw("codewrap")} checked={appearance.codewrap === "on"} onChange={(v) => change("codewrap", v ? "on" : "off")} />
        </SwitchGroup>
        <SwitchGroup title={st.holiday.title} note={st.holiday.note}>
          <Switch icon={<Snowflake className="size-[18px]" aria-hidden />} label={st.holiday.snow} hint={appearance.motion === "reduce" ? st.holiday.motionOff : st.holiday.snowHint} checked={appearance.snow === "on"} onChange={(v) => change("snow", v ? "on" : "off")} />
          <Switch icon={<Lightbulb className="size-[18px]" aria-hidden />} label={st.holiday.garland} hint={st.holiday.garlandHint} checked={appearance.garland === "on"} onChange={(v) => change("garland", v ? "on" : "off")} />
          <div className="px-4 py-3">
            <SnowOptions className="grid gap-3 md:grid-cols-3" />
          </div>
        </SwitchGroup>
      </div>

      <div className="flex flex-col gap-2.5">
        <div>
          <p className="text-sm font-medium text-ink">{ap.pages.label}</p>
          <p className="text-sm text-ink-3">{ap.pages.hint}</p>
        </div>
        <ul className="divide-y divide-line rounded-card border border-line bg-surface">
          {PAGE_KEYS.map((page) => (
            <li key={page} className="flex flex-col gap-2.5 px-4 py-3 md:flex-row md:items-center md:gap-4">
              <span className="text-sm text-ink md:w-40 md:shrink-0">{ap.pages.names[page]}</span>
              <AccentPicker
                label={ap.pages.names[page]}
                siteLabel={ap.pages.site}
                value={palettes[page] ?? null}
                onChange={(v) => {
                  setResetDone(false);
                  setPalette(page, v);
                }}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="inline-flex items-center gap-2 text-sm text-ink-3">
          <Palette className="size-4" aria-hidden />
          {ap.note}
        </p>
        <div className="flex items-center gap-3">
          <p role="status" className="text-sm text-success">
            {resetDone && (
              <span className="inline-flex items-center gap-1">
                <Check className="size-4" aria-hidden />
                {ap.resetDone}
              </span>
            )}
          </p>
          <Button
            variant="secondary"
            size="sm"
            disabled={pristine}
            icon={<RotateCcw className="size-4" />}
            className="whitespace-nowrap"
            onClick={() => {
              reset();
              resetPagePalettes();
              mentorLook.reset();
              setResetDone(true);
            }}
          >
            {ap.reset}
          </Button>
        </div>
      </div>
    </div>
  );
}
