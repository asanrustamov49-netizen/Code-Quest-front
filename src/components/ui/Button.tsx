"use client";

import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Кнопка со всеми состояниями из AGENTS.md: загрузка, успех, ошибка, недоступна.
 * Основные варианты «нажимаются» как блок: нижняя грань уходит, кнопка опускается.
 */

export type ButtonState = "idle" | "loading" | "success" | "error";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "violet" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  state?: ButtonState;
  icon?: ReactNode;
  fullWidth?: boolean;
};

const VARIANTS = {
  primary:
    "bg-primary text-on-primary shadow-[0_6px_16px_-8px_var(--c-primary)] hover:bg-primary-hover active:translate-y-px",
  violet:
    "bg-violet text-on-primary shadow-[0_6px_16px_-8px_var(--c-violet)] hover:brightness-110 active:translate-y-px",
  secondary:
    "bg-surface text-ink border border-line shadow-soft hover:border-line-strong hover:bg-sunken active:translate-y-px",
  ghost: "bg-transparent text-ink-2 hover:bg-sunken hover:text-ink",
  danger:
    "bg-danger text-on-primary hover:brightness-110 active:translate-y-px",
} as const;

const SIZES = {
  sm: "min-h-8 py-1 px-3 text-sm gap-1.5",
  md: "min-h-10 py-1.5 px-4 text-[15px] gap-2",
  lg: "min-h-12 py-2 px-6 text-base gap-2.5",
} as const;

/** Классы кнопки для ссылки (`<Link>`), которая выглядит как кнопка. */
export function buttonClassName({ variant = "primary", size = "md", className }: { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES; className?: string } = {}) {
  return cn(
    "relative inline-flex select-none items-center justify-center text-center leading-tight rounded-control font-medium transition-[transform,box-shadow,background-color,filter] duration-100",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  state = "idle",
  icon,
  fullWidth,
  disabled,
  className,
  children,
  ...rest
}: Props) {
  const busy = state === "loading";
  const stateIcon =
    state === "loading" ? (
      <LoaderCircle className="size-4 animate-spin" aria-hidden />
    ) : state === "success" ? (
      <Check className="size-4 animate-pop" aria-hidden />
    ) : state === "error" ? (
      <CircleAlert className="size-4" aria-hidden />
    ) : (
      icon
    );

  return (
    <button
      type="button"
      {...rest}
      disabled={disabled}
      aria-busy={busy || undefined}
      aria-disabled={disabled || busy || undefined}
      onClick={busy ? (event) => event.preventDefault() : rest.onClick}
      className={cn(
        buttonClassName({ variant, size }),
        fullWidth && "w-full",
        busy && "cursor-progress",
        state === "error" && "animate-shake",
        state === "success" && variant !== "ghost" && "bg-success! shadow-none!",
        "disabled:cursor-not-allowed disabled:bg-sunken disabled:text-ink-3 disabled:shadow-none disabled:border-line disabled:translate-y-0",
        className,
      )}
    >
      {stateIcon}
      <span>{children}</span>
    </button>
  );
}
