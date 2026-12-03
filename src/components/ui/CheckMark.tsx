import { cn } from "@/utils/cn";

/** Галочка, которая «рисуется» — завершение урока или задания. */
export function CheckMark({ className, animated = true }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn("size-5", className)}>
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="24"
        strokeDashoffset={animated ? 24 : 0}
        className={animated ? "animate-draw" : undefined}
      />
    </svg>
  );
}
