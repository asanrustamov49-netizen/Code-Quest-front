"use client";

import { ArrowRight, LogIn, Play } from "lucide-react";
import Link from "@/components/ui/Link";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { cn } from "@/utils/cn";
import { useI18n } from "@/hooks/i18n/useI18n";

/**
 * Кнопки входа на лендинге. Уже вошёл — одна кнопка «Продолжить обучение».
 * Пока неизвестно (серверный рендер) — место под кнопки занято, но они не показываются.
 */

const PRIMARY =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control bg-primary bg-[image:var(--g-brand)] px-6 font-medium text-white shadow-[0_8px_20px_-10px_var(--c-primary)] transition-[transform,filter] duration-100 hover:brightness-110 active:translate-y-px";
const SECONDARY =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control border border-line-strong bg-surface px-6 font-medium text-ink transition-[transform,background-color] duration-100 hover:bg-sunken active:translate-y-px";

export function AuthCtas({ className, secondary = true }: { className?: string; secondary?: boolean }) {
  const hasToken = useHasToken();
  const { t } = useI18n();

  if (hasToken === null) return <div className={cn("h-12", className)} aria-hidden />;

  if (hasToken) {
    return (
      <div className={cn("flex flex-wrap gap-3", className)}>
        <Link href="/dashboard" className={PRIMARY}>
          <Play className="size-4" aria-hidden />
          {t.landing.continue}
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Link href="/auth?mode=register" className={PRIMARY}>
        {t.landing.start}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      {secondary && (
        <Link href="/auth" className={SECONDARY}>
          <LogIn className="size-4" aria-hidden />
          {t.landing.signIn}
        </Link>
      )}
    </div>
  );
}

/** Компактный вариант для шапки. */
export function HeaderAuth() {
  const hasToken = useHasToken();
  const { t } = useI18n();
  if (hasToken === null) return <span className="h-9 w-24" aria-hidden />;
  if (hasToken) {
    return (
      <Link href="/dashboard" className="inline-flex h-9 items-center whitespace-nowrap rounded-control bg-primary px-3.5 text-sm font-medium text-on-primary shadow-[0_2px_0_var(--c-primary-edge)] active:translate-y-[2px] active:shadow-none">
        {t.landing.myCourse}
      </Link>
    );
  }
  return (
    <>
      <Link href="/auth" className="inline-flex h-9 items-center whitespace-nowrap rounded-control px-3 text-sm font-medium text-ink-2 hover:bg-sunken hover:text-ink">
        {t.landing.signIn}
      </Link>
      <Link
        href="/auth?mode=register"
        className="hidden h-9 items-center rounded-control bg-primary px-3.5 text-sm font-medium text-on-primary shadow-[0_2px_0_var(--c-primary-edge)] active:translate-y-[2px] active:shadow-none sm:inline-flex"
      >
        {t.landing.startShort}
      </Link>
    </>
  );
}
