import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * Фирменная графика CodeQuest: обложки разделов и медали. Всё декоративное: aria-hidden.
 */

/* ---------- Обложки курсов, проектов и задач ---------- */

export type CoverTone = "primary" | "violet" | "sky";

const TONE: Record<CoverTone, { stroke: string; fill: string }> = {
  primary: { stroke: "stroke-primary", fill: "fill-primary" },
  violet: { stroke: "stroke-violet", fill: "fill-violet" },
  sky: { stroke: "stroke-sky", fill: "fill-sky" },
};

/** Цвет обложки: текст значка, мягкий фон плитки и кольца — через currentColor. */
const COVER_TONE: Record<CoverTone, string> = { primary: "text-primary", violet: "text-violet", sky: "text-sky" };

/**
 * Обложка раздела: значок того, что внутри (курс, проект, задача), в плитке с орбитами на мягком
 * точечном узоре. `banner` — широкая полоса курса: значок слева и дорожка модулей,
 * пройденная часть (`progress`, 0…1) подсвечена.
 */
export function Cover({
  icon,
  tone = "primary",
  muted = false,
  banner = false,
  steps = 5,
  progress = 0,
  badge,
  className,
}: {
  icon: ReactNode;
  /** Маленький значок в углу плитки: замок, галочка. */
  badge?: ReactNode;
  tone?: CoverTone;
  muted?: boolean;
  banner?: boolean;
  steps?: number;
  progress?: number;
  className?: string;
}) {
  const reached = Math.round(Math.max(0, Math.min(1, progress)) * steps);
  const tile = (
    <span className="relative grid shrink-0 place-items-center">
      {/* орбиты вокруг плитки */}
      <span className={cn("absolute rounded-full border border-current opacity-15", banner ? "size-28" : "size-[5.5rem]")} />
      <span className={cn("absolute rounded-full border border-dashed border-current opacity-25", banner ? "size-20" : "size-16")} />
      <span
        className={cn(
          "relative grid place-items-center rounded-control border border-line bg-surface shadow-[0_8px_20px_-12px_var(--c-shadow)] [&>svg]:size-[45%]",
          banner ? "size-14" : "size-11",
        )}
      >
        {icon}
        {badge && (
          <span className="absolute -right-1.5 -bottom-1.5 grid size-5 place-items-center rounded-full border border-line bg-surface text-ink-2 shadow-sm [&>svg]:size-3">
            {badge}
          </span>
        )}
      </span>
    </span>
  );
  return (
    <div
      aria-hidden
      className={cn(
        "relative flex h-full w-full items-center overflow-hidden bg-sunken",
        COVER_TONE[tone],
        banner ? "gap-6 px-6 sm:gap-10 sm:px-10" : "justify-center",
        muted && "opacity-75 grayscale",
        className,
      )}
    >
      {/* точечный узор в цвете обложки, к краям гаснет */}
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(currentColor_1px,transparent_1.2px)] [background-size:14px_14px] opacity-[0.14] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,currentColor,transparent_60%)] opacity-[0.07]" />
      {tile}
      {banner && (
        <span className="relative flex min-w-0 flex-1 items-center">
          {Array.from({ length: steps }, (_, i) => {
            const done = i < reached;
            const current = i === reached && reached < steps;
            return (
              <span key={i} className={cn("flex items-center", i < steps - 1 && "flex-1")}>
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-full border-2 sm:size-5",
                    done ? "border-current bg-current" : current ? "border-current bg-surface" : "border-line-strong bg-surface",
                  )}
                >
                  {current && <span className="size-1.5 rounded-full bg-current sm:size-2" />}
                </span>
                {i < steps - 1 && <span className={cn("h-0.5 flex-1 rounded-full", i < reached ? "bg-current" : "bg-line-strong")} />}
              </span>
            );
          })}
        </span>
      )}
    </div>
  );
}

/* ---------- Медаль достижения ---------- */

/** Шестигранная медаль: получена — цветная с ореолом, не получена — пунктирный контур. */
export function Medal({ earned, tone = "primary", children, className }: { earned: boolean; tone?: CoverTone; children: ReactNode; className?: string }) {
  const t = TONE[tone];
  return (
    <span className={cn("relative grid size-16 shrink-0 place-items-center", className)} aria-hidden>
      <svg viewBox="0 0 64 72" className="absolute inset-0 h-full w-full">
        <path
          d="M32 3 59 18.5v35L32 69 5 53.5v-35z"
          className={earned ? cn(t.stroke, "fill-surface") : "fill-sunken stroke-line-strong"}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray={earned ? undefined : "4 5"}
        />
        {earned && <path d="M32 11 52 22.5v27L32 61 12 49.5v-27z" className={t.fill} fillOpacity="0.16" />}
      </svg>
      <span className={cn("relative", earned ? (tone === "violet" ? "text-violet" : tone === "sky" ? "text-sky" : "text-primary") : "text-ink-3")}>{children}</span>
    </span>
  );
}
