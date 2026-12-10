import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Подсказка при наведении и фокусе клавиатурой: появляется с небольшой задержкой,
 * чтобы не мигать, когда курсор просто проходит мимо. Текст — для зрячих; у кнопки свой aria-label.
 */
export function Tip({ label, side = "bottom", align = "center", children, className }: { label: string; side?: "top" | "bottom"; align?: "center" | "end"; children: ReactNode; className?: string }) {
  return (
    <span className={cn("ui-tip relative inline-flex", className)}>
      {children}
      <span role="presentation" aria-hidden data-side={side} data-align={align} className="ui-tip-box">
        {label}
      </span>
    </span>
  );
}
