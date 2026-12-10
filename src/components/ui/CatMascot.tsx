"use client";

import { useEffect, useRef } from "react";
const styles = new Proxy({} as Record<string, string>, { get: (_, k) => `cat-${String(k)}` });

export type CatMood = "idle" | "happy" | "cheer" | "thinking" | "oops" | "sleep";

type Props = {
  mood?: CatMood;
  /** Размер в px (квадрат). */
  size?: number;
  /** Подпись для скринридера; без неё кот декоративный (aria-hidden). */
  label?: string;
  /** Следить глазами за курсором (только idle/thinking). */
  followPointer?: boolean;
  /** Кот в полный рост: тело, лапы, хвост. `size` — ширина, высота в 1.28 раза больше. */
  full?: boolean;
  /** Наряд CodeQuest (только `full`): `cap` — шапочка выпускника за пройденный урок. */
  outfit?: "none" | "cap";
  /** Кот идёт по карте курса: шаг-покачивание. */
  walking?: boolean;
  className?: string;
};

/** Глаза: open — белок и тёмный зрачок с бликом (при thinking зрачок смотрит вверх), arc — улыбка «^ ^», line — закрыты. */
const EYES: Record<CatMood, "open" | "up" | "worried" | "arc" | "line"> = {
  idle: "open",
  thinking: "up",
  happy: "arc",
  cheer: "arc",
  oops: "worried",
  sleep: "line",
};

function Eye({ cx, kind }: { cx: number; kind: (typeof EYES)[CatMood] }) {
  if (kind === "arc") return <path d={`M${cx - 6} 60 Q${cx} 50 ${cx + 6} 60`} fill="none" stroke="var(--c-cat-eye)" strokeWidth={4.5} strokeLinecap="round" />;
  if (kind === "line") return <path d={`M${cx - 6} 57 Q${cx} 61 ${cx + 6} 57`} fill="none" stroke="var(--c-cat-eye)" strokeWidth={4} strokeLinecap="round" />;
  const cy = kind === "worried" ? 58 : 56;
  const dy = kind === "up" ? -2.6 : 0;
  return (
    <g>
      {/* белок; зрачок с бликом следит за курсором (класс eyes) */}
      <ellipse cx={cx} cy={cy} rx={7.6} ry={kind === "worried" ? 7.2 : 9} fill="#ffffff" />
      <g className={styles.eyes}>
        <circle cx={cx + 0.4} cy={cy + 0.6 + dy} r={kind === "worried" ? 3.9 : 4.7} fill="var(--c-cat-eye)" />
        <circle cx={cx + 2} cy={cy - 1.4 + dy} r={1.6} fill="#ffffff" />
      </g>
      {kind === "worried" && (
        <path d={cx < 50 ? `M${cx - 7} 46 L${cx + 5} 42` : `M${cx - 5} 42 L${cx + 7} 46`} stroke="var(--c-cat-eye)" strokeWidth={2.5} strokeLinecap="round" />
      )}
    </g>
  );
}

const MOUTH: Record<CatMood, string> = {
  idle: "M43 77 Q46.5 80.5 50 77 Q53.5 80.5 57 77",
  thinking: "M45 78 L55 78",
  happy: "M43 75 Q50 85 57 75 Z",
  cheer: "M42 74 Q50 87 58 74 Z",
  oops: "M43 79 Q46.5 75.5 50 79 Q53.5 82.5 57 79",
  sleep: "M43 77 Q46.5 80.5 50 77 Q53.5 80.5 57 77",
};

/**
 * Кот-наставник CodeQuest: белые глаза с тёмными зрачками, эмоции под события обучения.
 * Анимации — только transform/opacity; при prefers-reduced-motion кот неподвижен.
 */
export function CatMascot({ mood = "idle", size = 96, label, followPointer = true, full = false, outfit = "none", walking = false, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const tracks = followPointer && (mood === "idle" || mood === "thinking");

  useEffect(() => {
    const el = ref.current;
    if (!el || !tracks || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const len = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, len / 300) * (r.width / 100) * 3;
        el.style.setProperty("--lx", `${((dx / len) * k).toFixed(2)}px`);
        el.style.setProperty("--ly", `${((dy / len) * k).toFixed(2)}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      el.style.removeProperty("--lx");
      el.style.removeProperty("--ly");
    };
  }, [tracks, mood]);

  const open = mood === "happy" || mood === "cheer";

  return (
    <span
      ref={ref}
      // key перезапускает одноразовые анимации (прыжок, «ой») при смене эмоции
      key={mood}
      className={`brand-fixed ${styles.root} ${styles[mood]} ${full ? styles.full : ""} ${walking ? styles.walk : ""} ${className ?? ""}`}
      style={{ width: size, height: full ? Math.round(size * 1.28) : size }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox={full ? "0 0 100 128" : "0 0 100 100"} className={styles.svg}>
        <g className={styles.figure}>
        {full && (
          <>
            <path className={styles.tail} d="M66 112 Q88 116 88 96 Q88 84 95 77" fill="none" stroke="var(--c-primary)" strokeWidth={7} strokeLinecap="round" />
            <g className={styles.body}>
              <path d="M33 60 Q25 92 31 113 Q34 121 50 121 Q66 121 69 113 Q75 92 67 60 Q58 56 50 56 Q42 56 33 60Z" fill="var(--c-primary)" />
              <ellipse cx="50" cy="98" rx="10" ry="14" fill="var(--c-surface)" opacity={0.16} />
              <ellipse cx="42" cy="119" rx="7.5" ry="4.5" fill="var(--c-primary)" stroke="var(--c-surface)" strokeOpacity={0.35} strokeWidth={1.2} />
              <ellipse cx="58" cy="119" rx="7.5" ry="4.5" fill="var(--c-primary)" stroke="var(--c-surface)" strokeOpacity={0.35} strokeWidth={1.2} />
            </g>
          </>
        )}
        <g transform={full ? "translate(15 0) scale(0.7)" : undefined}>
        <g className={styles.head}>
          <path d="M18 44 L24 10 L42 30 Q50 27 58 30 L76 10 L82 44 Q86 84 50 90 Q14 84 18 44Z" fill="var(--c-primary)" />
          <path className={`${styles.ear} ${styles.earL}`} d="M27 21 L31 37 L39 31Z" fill="var(--c-cat-ear)" />
          <path className={styles.ear} d="M73 21 L69 37 L61 31Z" fill="var(--c-cat-ear)" />
          <g className={mood === "sleep" ? undefined : styles.blink}>
            <Eye cx={37} kind={EYES[mood]} />
            <Eye cx={63} kind={EYES[mood]} />
          </g>
          <path d="M45 69 L55 69 L50 74Z" fill="var(--c-cat-nose)" />
          <path d={MOUTH[mood]} fill={open ? "var(--c-cat-nose)" : "none"} stroke="var(--c-surface)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 70 L35 71 M24 76 L35 74 M77 70 L65 71 M76 76 L65 74" stroke="var(--c-surface)" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
        </g>
        {full && outfit === "cap" && (
          <g>
            <path d="M37 27 L37 34 Q50 40 63 34 L63 27Z" fill="var(--c-ink)" />
            <path d="M26 22 L50 11 L74 22 L50 32Z" fill="var(--c-ink)" />
            <path d="M50 21 L70 27 L70 37" fill="none" stroke="var(--c-cat-nose)" strokeWidth={2} strokeLinecap="round" />
          </g>
        )}
        {mood === "thinking" && (
          <g fill="var(--c-violet)">
            <circle className={styles.dot} cx="84" cy="22" r="3.5" />
            <circle className={styles.dot} cx="93" cy="14" r="3.5" />
            <circle className={styles.dot} cx="100" cy="4" r="3.5" />
          </g>
        )}
        </g>
        {full && mood === "sleep" && (
          <g fill="var(--c-ink-3)" fontFamily="var(--font-mono, monospace)" fontWeight={600}>
            <text className={styles.dot} x="76" y="20" fontSize="12">z</text>
            <text className={styles.dot} x="86" y="10" fontSize="9">z</text>
          </g>
        )}
        </g>
      </svg>
    </span>
  );
}
