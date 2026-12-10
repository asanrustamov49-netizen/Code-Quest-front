"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export type SelectOption<V extends string> = { value: V; label: string; icon?: ReactNode };

type Props<V extends string> = {
  value: V;
  options: SelectOption<V>[];
  onChange: (value: V) => void;
  /** Подпись для скринридера и подсказка. */
  label: string;
  /** Иконка слева в кнопке. */
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  /** Сторона, к которой прижат список. */
  align?: "left" | "right";
};

/**
 * Выпадающий список в стиле выбора языка: кнопка + ARIA listbox (стрелки / Home / End / Enter / Esc).
 * Используется вместо нативного <select> во всех фильтрах.
 */
export function Select<V extends string>({ value, options, onChange, label, icon, disabled, className, align = "left" }: Props<V>) {
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const [active, setActive] = useState(selectedIndex);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options[selectedIndex];

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };
  const openList = () => {
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (next: V) => {
    close();
    if (next !== value) onChange(next);
  };

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onListKey = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, () => number> = {
      ArrowDown: () => (active >= last ? 0 : active + 1),
      ArrowUp: () => (active <= 0 ? last : active - 1),
      Home: () => 0,
      End: () => last,
    };
    if (moves[event.key]) {
      event.preventDefault();
      setActive(moves[event.key]());
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(options[active].value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}: ${current?.label ?? ""}`}
        title={label}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={cn(
          "inline-flex h-9 w-full items-center gap-1.5 rounded-control border border-line bg-surface pr-2 pl-2.5 text-sm font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-line-strong text-ink",
        )}
      >
        {icon && <span className="shrink-0 [&>svg]:size-4" aria-hidden>{icon}</span>}
        <span className="min-w-0 flex-1 truncate text-left">{current?.label}</span>
        <ChevronDown aria-hidden className={cn("size-3.5 shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKey}
          className={cn(
            "absolute top-full z-50 mt-1.5 max-h-72 min-w-full overflow-y-auto rounded-card border border-line bg-surface p-1 shadow-[0_10px_28px_-10px_var(--c-shadow)] outline-none motion-safe:animate-menu-in",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {options.map((option, index) => {
            const selected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${id}-${index}`}
                role="option"
                aria-selected={selected}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(option.value)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-field px-2.5 py-2 text-sm whitespace-nowrap text-ink-2",
                  index === active && "bg-sunken text-ink",
                  selected && "font-medium text-ink",
                )}
              >
                {option.icon && <span className="shrink-0 text-ink-3 [&>svg]:size-4" aria-hidden>{option.icon}</span>}
                <span className="flex-1">{option.label}</span>
                {selected && <Check aria-hidden className="size-4 shrink-0 text-primary" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
