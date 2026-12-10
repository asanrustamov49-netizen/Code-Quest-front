"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useUpdateMe } from "@/hooks/auth/useUpdateMe";
import { LOCALE_NAMES, LOCALES, withLocale, type Locale } from "@/i18n/config";
import { cn } from "@/utils/cn";

const SHORT: Record<Locale, string> = { ky: "KY", ru: "RU", en: "EN" };

/**
 * Язык интерфейса: кнопка + выпадающий список (ARIA listbox, стрелки / Home / End / Enter / Esc).
 * Меняет язык в адресе; у вошедшего ученика выбор сохраняется в профиле.
 */
export function LocaleSwitcher({ saveToProfile = false, className }: { saveToProfile?: boolean; className?: string }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const { updateMe, status } = useUpdateMe();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => LOCALES.indexOf(locale));
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const busy = status === "loading";

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };

  const openList = () => {
    setActive(LOCALES.indexOf(locale));
    setOpen(true);
  };

  const choose = (next: Locale) => {
    close();
    if (next === locale) return;
    if (saveToProfile) void updateMe({ locale: next });
    router.replace(withLocale(next, `${pathname}${window.location.search}`), { scroll: false });
  };

  // Фокус в список при открытии; клик вне — закрыть.
  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onButtonKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openList();
    }
  };

  const onListKey = (event: KeyboardEvent) => {
    const last = LOCALES.length - 1;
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
      choose(LOCALES[active]);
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
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${t.shell.language}: ${LOCALE_NAMES[locale]}`}
        aria-busy={busy || undefined}
        title={t.shell.language}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKey}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-control border border-line bg-surface pr-2 pl-2.5 text-sm font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          open && "border-line-strong text-ink",
          busy && "cursor-wait",
        )}
      >
        <Languages className="size-4 shrink-0" aria-hidden />
        <span aria-hidden>{SHORT[locale]}</span>
        <ChevronDown aria-hidden className={cn("size-3.5 shrink-0 text-ink-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={t.shell.language}
          aria-activedescendant={`${id}-${LOCALES[active]}`}
          onKeyDown={onListKey}
          className="absolute top-full right-0 z-50 mt-1.5 w-44 rounded-card border border-line bg-surface p-1 shadow-[0_10px_28px_-10px_var(--c-shadow)] outline-none motion-safe:animate-menu-in"
        >
          {LOCALES.map((code, index) => {
            const selected = code === locale;
            return (
              <li
                key={code}
                id={`${id}-${code}`}
                role="option"
                lang={code}
                aria-selected={selected}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(code)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-field px-2.5 py-2 text-sm text-ink-2",
                  index === active && "bg-sunken text-ink",
                  selected && "font-medium text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid h-5 w-7 shrink-0 place-items-center rounded-[4px] text-[11px] font-semibold",
                    selected ? "bg-primary text-on-primary" : "bg-sunken text-ink-3",
                    index === active && !selected && "bg-surface",
                  )}
                >
                  {SHORT[code]}
                </span>
                <span className="flex-1">{LOCALE_NAMES[code]}</span>
                {selected && <Check aria-hidden className="size-4 shrink-0 text-primary" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
