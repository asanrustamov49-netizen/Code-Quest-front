import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Tone = "neutral" | "primary" | "sky" | "violet" | "success" | "warning" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-sunken text-ink-2",
  primary: "bg-primary-soft text-primary",
  sky: "bg-sky-soft text-sky",
  violet: "bg-violet-soft text-violet",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      {...rest}
      className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-medium leading-5", TONES[tone], className)}
    />
  );
}
