import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Значок со счётчиком: серия, XP, уровень. `label` — полный текст для скринридера и подсказки. */
type Props = {
  icon: ReactNode;
  value: ReactNode;
  label: string;
  tone?: "primary" | "violet" | "warning" | "neutral";
  className?: string;
};

const TONES = {
  primary: "text-primary",
  violet: "text-violet",
  warning: "text-warning",
  neutral: "text-ink-3",
} as const;

export function StatChip({ icon, value, label, tone = "neutral", className }: Props) {
  return (
    <span
      title={label}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-control border border-line bg-surface px-2.5 text-sm font-medium tabular-nums text-ink",
        className,
      )}
    >
      <span className={cn("[&>svg]:size-4", TONES[tone])} aria-hidden>
        {icon}
      </span>
      <span aria-hidden>{value}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
