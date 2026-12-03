import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

/**
 * Карточка-лист. `plain` — обычный блок, `raised` — с нижней гранью (то, что можно нажать или
 * главное на экране), `accent` — выделенная кобальтом (текущий урок, активное задание).
 */
type Props = HTMLAttributes<HTMLDivElement> & {
  variant?: "plain" | "raised" | "accent";
  padding?: "none" | "sm" | "md" | "lg";
};

const VARIANTS = {
  plain: "border border-line",
  raised: "border border-line shadow-[0_3px_0_var(--c-line)]",
  accent: "border-[1.5px] border-primary shadow-[0_3px_0_var(--c-primary-soft)]",
} as const;

const PADDING = { none: "", sm: "p-3", md: "p-4 sm:p-5", lg: "p-5 sm:p-7" } as const;

export function Card({ variant = "plain", padding = "md", className, ...rest }: Props) {
  return <div {...rest} className={cn("rounded-card bg-surface", VARIANTS[variant], PADDING[padding], className)} />;
}
