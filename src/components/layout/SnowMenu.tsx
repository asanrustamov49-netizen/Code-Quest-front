"use client";

import { Snowflake } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useAppearance } from "@/hooks/settings/useAppearance";
import { cn } from "@/utils/cn";
import { SnowOptions } from "./SnowOptions";

/** Кнопка ❄ в шапке: включить снег и настроить его, не уходя со страницы. */
export function SnowMenu() {
  const { t } = useI18n();
  const h = t.settings.holiday;
  const { appearance, set } = useAppearance();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const on = appearance.snow === "on";

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative hidden sm:block">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={h.menu}
        title={h.menu}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "grid size-9 place-items-center rounded-control border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          on ? "border-primary/40 bg-primary-soft text-primary" : "border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
        )}
      >
        <Snowflake className="size-4" aria-hidden />
      </button>
      {open && (
        <div id={id} role="dialog" aria-label={h.menu} className="absolute top-full right-0 z-50 mt-1.5 w-80 rounded-card border border-line bg-surface p-4 shadow-[0_10px_28px_-10px_var(--c-shadow)] motion-safe:animate-menu-in">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <Snowflake className="size-4 text-primary" aria-hidden />
              {h.snow}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={h.snow}
              onClick={() => set("snow", on ? "off" : "on")}
              className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", on ? "bg-[image:var(--g-brand)]" : "bg-line-strong")}
            >
              <span className={cn("absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform", on && "translate-x-4")} />
            </button>
          </div>
          <SnowOptions />
          {appearance.motion === "reduce" && <p className="mt-3 text-xs text-ink-3">{h.motionOff}</p>}
        </div>
      )}
    </div>
  );
}
