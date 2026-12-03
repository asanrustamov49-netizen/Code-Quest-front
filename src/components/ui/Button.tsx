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
    "bg-primary text-on-primary shadow-[0_3px_0_var(--c-primary-edge)] hover:bg-primary-hover active:translate-y-[3px] active:shadow-none",
  violet:
    "bg-violet text-on-primary shadow-[0_3px_0_var(--c-violet-edge)] hover:brightness-110 active:translate-y-[3px] active:shadow-none",
  secondary:
    "bg-surface text-ink border border-line-strong shadow-[0_2px_0_var(--c-line-strong)] hover:bg-sunken active:translate-y-[2px] active:shadow-none",
  ghost: "bg-transparent text-ink-2 hover:bg-sunken hover:text-ink",
  danger:
    "bg-danger text-on-primary shadow-[0_3px_0_color-mix(in_srgb,var(--c-danger)_60%,black)] active:translate-y-[3px] active:shadow-none",
} as const;

const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-[15px] gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
} as const;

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
        "relative inline-flex select-none items-center justify-center rounded-control font-medium transition-[transform,box-shadow,background-color,filter] duration-100",
        VARIANTS[variant],
        SIZES[size],
        fullWidth && "w-full",
        busy && "cursor-progress",
        state === "error" && "animate-shake",
        state === "success" && variant !== "ghost" && "bg-success! shadow-[0_3px_0_color-mix(in_srgb,var(--c-success)_60%,black)]!",
        "disabled:cursor-not-allowed disabled:bg-sunken disabled:text-ink-3 disabled:shadow-none disabled:border-line disabled:translate-y-0",
        className,
      )}
    >
      {stateIcon}
      <span>{children}</span>
    </button>
  );
}
