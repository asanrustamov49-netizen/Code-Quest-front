import { cn } from "@/utils/cn";

/**
 * «+15 XP», который всплывает и тает над местом действия. Родитель должен быть `relative`;
 * чтобы проиграть ещё раз — поменять `key`.
 */
export function XpGain({ amount, className }: { amount: number; className?: string }) {
  if (amount <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-violet px-2 py-0.5 font-mono text-sm font-medium text-on-primary animate-xp-rise",
        className,
      )}
    >
      +{amount} XP
    </span>
  );
}
