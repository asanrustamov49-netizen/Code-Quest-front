"use client";

import { Flame, Trophy, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { CatMascot } from "@/components/ui/CatMascot";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";

function Badge({ className, delay, children }: { className: string; delay: number; children: ReactNode }) {
  return (
    <div
      className={cn("float-y absolute flex items-center gap-2.5 rounded-card border border-line bg-surface/95 px-3 py-2.5 shadow-[0_14px_34px_-14px_var(--c-shadow)] sm:px-4 sm:py-3", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/** Иллюстрация первого экрана: кот-выпускник и карточки того, что даёт учёба — XP, серия, модуль, награда. */
export function HeroScene() {
  const { t } = useI18n();
  const s = t.landing.scene;
  return (
    <figure aria-label={s.label} className="relative h-[360px] overflow-hidden rounded-panel border border-line bg-surface shadow-[0_30px_60px_-30px_rgb(20_30_80/0.3)] sm:h-[440px]">
      <div aria-hidden className="absolute inset-0 bg-[image:var(--g-wash)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(var(--c-line)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div aria-hidden className="absolute top-1/2 left-1/2 size-[260px] -translate-x-1/2 -translate-y-[46%] rounded-full bg-[image:var(--g-brand)] opacity-20 blur-2xl sm:size-[320px]" />
      <div aria-hidden className="absolute top-1/2 left-1/2 size-[210px] -translate-x-1/2 -translate-y-[44%] rounded-full border border-primary/20 sm:size-[270px]" />
      <div aria-hidden className="absolute bottom-[14%] left-1/2 h-6 w-40 -translate-x-1/2 rounded-[50%] bg-ink/10 blur-md" />
      <div className="absolute bottom-[15%] left-1/2 origin-bottom -translate-x-1/2 max-sm:scale-[0.8]">
        <CatMascot mood="cheer" size={190} full outfit="cap" followPointer={false} />
      </div>

      <Badge className="top-[8%] left-[5%]" delay={0}>
        <span className="grid size-9 place-items-center rounded-control bg-violet-soft text-violet" aria-hidden>
          <Zap className="size-[18px]" />
        </span>
        <span>
          <span className="block font-semibold text-ink tabular-nums">{s.xp}</span>
          <span className="block text-xs text-ink-3">{s.xpLabel}</span>
        </span>
      </Badge>
      <Badge className="top-[12%] right-[5%] max-sm:hidden" delay={1200}>
        <span className="grid size-9 place-items-center rounded-control bg-warning-soft text-warning" aria-hidden>
          <Flame className="size-[18px]" />
        </span>
        <span className="text-sm font-semibold text-ink">{s.streak}</span>
      </Badge>
      <Badge className="bottom-[6%] left-[4%] max-sm:hidden" delay={2400}>
        <ProgressRing value={60} max={100} size={44} label={`${s.module}: ${s.moduleDone}`}>
          <span className="text-[11px] font-semibold text-ink">60%</span>
        </ProgressRing>
        <span>
          <span className="block font-semibold text-ink">{s.module}</span>
          <span className="block text-xs text-ink-3">{s.moduleDone}</span>
        </span>
      </Badge>
      <Badge className="right-[4%] bottom-[8%]" delay={3600}>
        <span className="grid size-9 place-items-center rounded-control bg-success-soft text-success" aria-hidden>
          <Trophy className="size-[18px]" />
        </span>
        <span>
          <span className="block text-xs text-ink-3">{s.award}</span>
          <span className="block text-sm font-semibold text-ink">{s.awardName}</span>
        </span>
      </Badge>
    </figure>
  );
}
