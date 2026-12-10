"use client";

import { BookOpen, Check, Palette, RotateCcw, Settings2, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { AccentPicker } from "@/components/ui/AccentPicker";
import { Button } from "@/components/ui/Button";
import { Tip } from "@/components/ui/Tip";
import { useI18n } from "@/hooks/i18n/useI18n";
import { MENTOR_LOOK_OPTIONS, useMentorLook } from "@/hooks/mentor/useMentorLook";
import { usePagePalette } from "@/hooks/settings/usePagePalette";
import { cn } from "@/utils/cn";

type Tab = "rules" | "look";

/**
 * Кнопка в шапке чата и боковая панель: все правила кота-наставника и вид этой страницы
 * (своя палитра, фон чата, размер текста). Вид хранится в браузере.
 */
export function MentorPanel() {
  const { t } = useI18n();
  const p = t.mentorPage.panel;
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("rules");
  const { look, set, reset, isDefault } = useMentorLook();
  const { palettes, set: setPalette } = usePagePalette();
  const [resetDone, setResetDone] = useState(false);
  const pristine = isDefault && !palettes.mentor;

  const close = () => dialog.current?.close();

  return (
    <>
      <Tip label={p.tip} align="end">
        <button
          type="button"
          aria-label={p.open}
          aria-haspopup="dialog"
          onClick={() => {
            setResetDone(false);
            dialog.current?.showModal();
          }}
          className="relative grid size-9 place-items-center rounded-control text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Settings2 className="size-[18px]" aria-hidden />
        </button>
      </Tip>

      <dialog
        ref={dialog}
        aria-labelledby="mentor-panel-title"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="side-sheet m-0 ml-auto h-dvh max-h-none w-[min(460px,100vw)] max-w-none overflow-hidden border-l border-line bg-surface p-0 text-ink backdrop:bg-scrim open:flex open:flex-col"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-5 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <h2 id="mentor-panel-title" className="text-lg font-semibold text-ink">
              {p.title}
            </h2>
            <p className="text-sm text-ink-3">{p.lead}</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label={p.close}
            className="grid size-8 shrink-0 place-items-center rounded-control text-ink-3 hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <X className="size-[18px]" aria-hidden />
          </button>
        </div>

        <div role="tablist" aria-label={p.title} className="flex shrink-0 gap-1 border-b border-line px-5">
          {(["rules", "look"] as const).map((key) => {
            const Icon = key === "rules" ? BookOpen : Palette;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`mentor-tab-${key}`}
                aria-selected={tab === key}
                aria-controls={`mentor-tabpanel-${key}`}
                onClick={() => setTab(key)}
                className={cn(
                  "-mb-px inline-flex items-center gap-2 border-b-2 px-2 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  tab === key ? "border-primary font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {p.tabs[key]}
              </button>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {tab === "rules" ? (
            <div role="tabpanel" id="mentor-tabpanel-rules" aria-labelledby="mentor-tab-rules" className="flex flex-col gap-5">
              {p.rules.map((section) => (
                <section key={section.title}>
                  <h3 className="text-sm font-medium text-ink">{section.title}</h3>
                  <ul className="mt-2 flex flex-col gap-1.5 text-sm text-ink-2">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                        <span className="text-pretty">{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div role="tabpanel" id="mentor-tabpanel-look" aria-labelledby="mentor-tab-look" className="flex flex-col gap-6">
              <section>
                <h3 className="mb-2.5 text-sm font-medium text-ink">{p.look.palette}</h3>
                <AccentPicker
                  label={p.look.palette}
                  siteLabel={p.look.paletteSite}
                  value={palettes.mentor ?? null}
                  onChange={(v) => {
                    setResetDone(false);
                    setPalette("mentor", v);
                  }}
                />
              </section>
              <Segment
                label={p.look.backdrop}
                options={MENTOR_LOOK_OPTIONS.backdrop}
                value={look.backdrop}
                text={(v) => p.look.backdrops[v]}
                preview={(v) => <span aria-hidden data-backdrop={v} className="mentor-swatch block h-9 w-full rounded-[6px] border border-line" />}
                onChange={(v) => {
                  setResetDone(false);
                  set("backdrop", v);
                }}
              />
              <Segment
                label={p.look.text}
                options={MENTOR_LOOK_OPTIONS.text}
                value={look.text}
                text={(v) => p.look.texts[v]}
                preview={(v) => (
                  <span aria-hidden className="block leading-none font-medium text-ink" style={{ fontSize: { sm: 13, md: 15, lg: 18 }[v] }}>
                    Aa
                  </span>
                )}
                onChange={(v) => {
                  setResetDone(false);
                  set("text", v);
                }}
              />
              <p className="text-sm text-ink-3">{p.look.note}</p>
            </div>
          )}
        </div>

        {tab === "look" && (
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-line px-5 py-3">
            <p role="status" className="text-sm text-success">
              {resetDone && (
                <span className="inline-flex items-center gap-1">
                  <Check className="size-4" aria-hidden />
                  {t.profile.appearance.resetDone}
                </span>
              )}
            </p>
            <Button
              variant="secondary"
              size="sm"
              disabled={pristine}
              icon={<RotateCcw className="size-4" />}
              onClick={() => {
                reset();
                setPalette("mentor", null);
                setResetDone(true);
              }}
            >
              {p.look.reset}
            </Button>
          </div>
        )}
      </dialog>
    </>
  );
}

function Segment<V extends string>({ label, options, value, text, preview, onChange }: { label: string; options: readonly V[]; value: V; text: (v: V) => string; preview: (v: V) => ReactNode; onChange: (v: V) => void }) {
  return (
    <section>
      <h3 className="mb-2.5 text-sm font-medium text-ink">{label}</h3>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-[repeat(auto-fit,minmax(88px,1fr))] gap-2">
        {options.map((v) => (
          <label
            key={v}
            className={cn(
              "flex cursor-pointer flex-col gap-2 rounded-card border p-2.5 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
              v === value ? "border-primary bg-primary-soft text-ink" : "border-line text-ink-2 hover:border-line-strong",
            )}
          >
            <input type="radio" name={label} checked={v === value} onChange={() => onChange(v)} className="sr-only" />
            {preview(v)}
            <span>{text(v)}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
