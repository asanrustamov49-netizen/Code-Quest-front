"use client";

import { useAppearance } from "@/hooks/settings/useAppearance";

/** Цвета лампочек — сами огоньки, поэтому буквальные, а не токены темы. */
const BULBS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
const N = 28;

/** Гирлянда по верхнему краю шапки (настройки → «Праздничное настроение»). Декор: скрыта от скринридеров. */
export function Garland() {
  const { appearance } = useAppearance();
  if (appearance.garland !== "on") return null;
  // провод — дуги между точками крепления; лампочки висят в нижних точках дуг
  const step = 100 / N;
  let d = "M0 2";
  for (let i = 0; i < N; i++) d += ` Q${(i + 0.5) * step} 16 ${(i + 1) * step} 2`;
  return (
    <div aria-hidden className="garland">
      <svg className="garland-wire" viewBox="0 0 100 14" preserveAspectRatio="none">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: N }, (_, i) => (
        <span
          key={i}
          className="garland-bulb"
          style={{ left: `${(i + 0.5) * step}%`, ["--bulb" as string]: BULBS[i % BULBS.length], animationDelay: `${(i % 4) * 0.6}s` }}
        />
      ))}
    </div>
  );
}
