import type { ReactNode } from "react";

/** Кольцо прогресса (SVG): `value` из `max`, в центре — `children`. Анимируется только stroke-dashoffset при смене значения. */
export function ProgressRing({ value, max, size = 88, label, children }: { value: number; max: number; size?: number; label: string; children?: ReactNode }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const part = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <div role="img" aria-label={label} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--c-line)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - part)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
          opacity={part === 0 ? 0 : 1}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--c-primary)" />
            <stop offset="100%" stopColor="var(--c-violet)" />
          </linearGradient>
        </defs>
      </svg>
      <span className="relative text-center leading-tight">{children}</span>
    </div>
  );
}
