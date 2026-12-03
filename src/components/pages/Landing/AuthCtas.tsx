"use client";

import { ArrowRight, LogIn, Play } from "lucide-react";
import Link from "next/link";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { cn } from "@/utils/cn";

/**
 * Кнопки входа на лендинге. Уже вошёл — одна кнопка «Продолжить обучение».
 * Пока неизвестно (серверный рендер) — место под кнопки занято, но они не показываются.
 */

const PRIMARY =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control bg-primary px-6 font-medium text-on-primary shadow-[0_3px_0_var(--c-primary-edge)] transition-[transform,box-shadow,background-color] duration-100 hover:bg-primary-hover active:translate-y-[3px] active:shadow-none";
const SECONDARY =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control border border-line-strong bg-surface px-6 font-medium text-ink shadow-[0_2px_0_var(--c-line-strong)] transition-[transform,box-shadow] duration-100 hover:bg-sunken active:translate-y-[2px] active:shadow-none";

export function AuthCtas({ className, secondary = true }: { className?: string; secondary?: boolean }) {
  const hasToken = useHasToken();

  if (hasToken === null) return <div className={cn("h-12", className)} aria-hidden />;

  if (hasToken) {
    return (
      <div className={cn("flex flex-wrap gap-3", className)}>
        <Link href="/dashboard" className={PRIMARY}>
          <Play className="size-4" aria-hidden />
          Продолжить обучение
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      <Link href="/auth?mode=register" className={PRIMARY}>
        Начать обучение
        <ArrowRight className="size-4" aria-hidden />
      </Link>
      {secondary && (
        <Link href="/auth" className={SECONDARY}>
          <LogIn className="size-4" aria-hidden />
          Войти
        </Link>
      )}
    </div>
  );
}

/** Компактный вариант для шапки. */
export function HeaderAuth() {
  const hasToken = useHasToken();
  if (hasToken === null) return <span className="h-9 w-24" aria-hidden />;
  if (hasToken) {
    return (
      <Link href="/dashboard" className="inline-flex h-9 items-center rounded-control bg-primary px-3.5 text-sm font-medium text-on-primary shadow-[0_2px_0_var(--c-primary-edge)] active:translate-y-[2px] active:shadow-none">
        Мой курс
      </Link>
    );
  }
  return (
    <>
      <Link href="/auth" className="inline-flex h-9 items-center rounded-control px-3 text-sm font-medium text-ink-2 hover:bg-sunken hover:text-ink">
        Войти
      </Link>
      <Link
        href="/auth?mode=register"
        className="hidden h-9 items-center rounded-control bg-primary px-3.5 text-sm font-medium text-on-primary shadow-[0_2px_0_var(--c-primary-edge)] active:translate-y-[2px] active:shadow-none sm:inline-flex"
      >
        Начать
      </Link>
    </>
  );
}
