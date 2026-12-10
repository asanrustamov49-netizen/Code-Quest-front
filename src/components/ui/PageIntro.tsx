import type { ReactNode } from "react";
import { CatMascot, type CatMood } from "@/components/ui/CatMascot";
import { cn } from "@/utils/cn";

/** Вводная карточка страницы: мягкий фон палитры, кот и короткое пояснение. Заголовок страницы уже в шапке — здесь не повторяется. */
export function PageIntro({ mood = "idle", children, action, className }: { mood?: CatMood; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-card border border-line bg-surface px-5 py-5 shadow-raise sm:px-6", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)]" />
      <div className="relative flex flex-wrap items-center gap-4 sm:flex-nowrap sm:gap-5">
        <CatMascot mood={mood} size={64} className="shrink-0 max-sm:hidden" />
        <div className="min-w-0 flex-1 basis-60 text-pretty text-ink-2">{children}</div>
        {action}
      </div>
    </div>
  );
}
