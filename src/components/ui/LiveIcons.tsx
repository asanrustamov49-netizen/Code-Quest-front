import { useId, useState } from "react";
import { cn } from "@/utils/cn";

const FLAME = "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4";
const BOLT =
  "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z";

/**
 * Огонь серии: при живой серии — залитое пламя с тёплым градиентом и мягким дрожанием
 * (оно и есть «живое» состояние); серия 0 — нейтральный контур без движения.
 */
export function FlameIcon({ active, className }: { active: boolean; className?: string }) {
  const id = useId();
  if (!active) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
        <path d={FLAME} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("flame-live overflow-visible", className)}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc53d" />
          <stop offset="0.55" stopColor="#ff8a1f" />
          <stop offset="1" stopColor="#f2551f" />
        </linearGradient>
      </defs>
      <path d={FLAME} fill={`url(#${id}f)`} stroke="#e8571c" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M12 12.6c1.7 1.3 2.6 2.4 2.6 3.7a2.6 2.6 0 0 1-5.2 0c0-1.1.9-2.3 2.6-3.7Z" fill="#fff3c4" opacity="0.9" />
    </svg>
  );
}

/**
 * Энергия (XP): молния с градиентом в цвете палитры. Когда XP вырос, молния один раз «вспыхивает» —
 * анимация привязана к значению, а не крутится постоянно.
 */
export function BoltIcon({ value, className }: { value?: number; className?: string }) {
  const id = useId();
  const [initial] = useState(value);
  return (
    <svg key={value === initial ? "initial" : value} viewBox="0 0 24 24" aria-hidden className={cn(value !== initial && "bolt-pop", "brand-fixed overflow-visible", className)}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--c-violet) 45%, #fff)" }} />
          <stop offset="1" style={{ stopColor: "var(--c-violet)" }} />
        </linearGradient>
      </defs>
      <path d={BOLT} fill={`url(#${id}b)`} style={{ stroke: "var(--c-violet-edge)" }} strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
}
