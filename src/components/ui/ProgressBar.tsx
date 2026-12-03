import { cn } from "@/utils/cn";

/**
 * Полоса прогресса. Ширина меняется плавно: когда после решения приходят новые данные,
 * ученик видит, как полоса дорастает (игровой отклик, без отдельной анимации).
 */
type Props = {
  value: number;
  max?: number;
  label: string;
  /** Показать подпись и значение над полосой; иначе label только для скринридера. */
  showLabel?: boolean;
  valueText?: string;
  tone?: "primary" | "sky" | "violet" | "success";
  size?: "sm" | "md";
  className?: string;
};

const TONES = { primary: "bg-primary", sky: "bg-sky", violet: "bg-violet", success: "bg-success" } as const;

export function ProgressBar({ value, max = 100, label, showLabel, valueText, tone = "primary", size = "md", className }: Props) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const text = valueText ?? `${Math.round(percent)}%`;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {showLabel && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="text-ink-2">{label}</span>
          <span className="font-medium tabular-nums text-ink">{text}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={text}
        className={cn("overflow-hidden rounded-full bg-sunken", size === "sm" ? "h-1.5" : "h-2.5")}
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]", TONES[tone])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
