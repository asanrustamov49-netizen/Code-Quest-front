import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

/**
 * Карточка-лист. `plain` — обычный блок, `raised` — приподнятая с мягкой тенью (то, что можно нажать или
 * главное на экране), `accent` — главное действие экрана: контур цвета действия (текущий урок, активное задание).
 */
type Props = HTMLAttributes<HTMLDivElement> & {
  variant?: "plain" | "raised" | "accent";
  padding?: "none" | "sm" | "md" | "lg";
};

const VARIANTS = {
  plain: "border border-line shadow-soft",
  raised: "border border-line shadow-raise transition-[box-shadow,transform] duration-300 ease-out has-[a:hover]:-translate-y-0.5 has-[a:hover]:shadow-[0_18px_40px_-18px_var(--c-shadow)]",
  accent: "border border-primary/40 shadow-raise",
} as const;

const PADDING = { none: "", sm: "p-3", md: "p-4 sm:p-5", lg: "p-5 sm:p-7" } as const;

export function Card({ variant = "plain", padding = "md", className, ...rest }: Props) {
  return <div data-card="" {...rest} className={cn("rounded-card bg-surface", VARIANTS[variant], PADDING[padding], className)} />;
}
