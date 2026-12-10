"use client";

import { useEffect, useRef } from "react";
import { useAppearance, type Appearance } from "@/hooks/settings/useAppearance";

/** Снежинок на экран 1440×900; на других размерах — пропорционально площади. */
const COUNT: Record<Appearance["density"], number> = { light: 45, medium: 100, heavy: 190 };
const SPEED: Record<Appearance["speed"], number> = { slow: 0.55, normal: 1, fast: 1.8 };

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; spin: number; angle: number; alpha: number };

function makeFlake(w: number, h: number, top = false): Flake {
  const r = 1 + Math.random() * 2.6;
  return {
    x: Math.random() * w,
    y: top ? -10 - Math.random() * 40 : Math.random() * h,
    r,
    vy: 0.35 + r * 0.22 + Math.random() * 0.3,
    sway: 0.3 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.02,
    angle: Math.random() * Math.PI,
    alpha: 0.45 + Math.random() * 0.5,
  };
}

/** Шестилучевая снежинка с веточками. */
function drawFlake(ctx: CanvasRenderingContext2D, f: Flake) {
  const len = f.r * 2.6;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.moveTo(0, -len * 0.55);
    ctx.lineTo(-len * 0.28, -len * 0.8);
    ctx.moveTo(0, -len * 0.55);
    ctx.lineTo(len * 0.28, -len * 0.8);
    ctx.rotate(Math.PI / 3);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Снегопад поверх кабинета (настройки → «Праздничное настроение» или кнопка ❄ в шапке).
 * Холст не ловит нажатия и скрыт от скринридеров; при «без анимаций» снега нет.
 */
export function Snowfall() {
  const { appearance } = useAppearance();
  const ref = useRef<HTMLCanvasElement>(null);
  const { snow, density, speed, flake, motion } = appearance;
  const on = snow === "on" && motion === "full";

  useEffect(() => {
    const canvas = ref.current;
    if (!on || !canvas) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round((COUNT[density] * (w * h)) / (1440 * 900));
      flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(makeFlake(w, h));
    };
    resize();

    const k = SPEED[speed];
    let raf = 0;
    let t = 0;
    const frame = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      // цвет — по действующей теме (при «как в системе» она меняется без смены настройки)
      const color = document.documentElement.dataset.theme === "dark" ? "255,255,255" : "96,124,184";
      for (const f of flakes) {
        f.y += f.vy * k;
        f.x += Math.sin(t * f.sway + f.phase) * 0.35 * k;
        f.angle += f.spin * k;
        if (f.y > h + 10) Object.assign(f, makeFlake(w, h, true));
        if (f.x < -10) f.x = w + 10;
        else if (f.x > w + 10) f.x = -10;
        if (flake === "flakes") {
          ctx.strokeStyle = `rgba(${color},${f.alpha})`;
          ctx.lineWidth = 0.9;
          drawFlake(ctx, f);
        } else {
          ctx.fillStyle = `rgba(${color},${f.alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    const onVisible = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisible);
      ctx.clearRect(0, 0, w, h);
    };
  }, [on, density, speed, flake]);

  if (!on) return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-20 h-full w-full" />;
}
