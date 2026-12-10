"use client";

import { useI18n } from "@/hooks/i18n/useI18n";
import Link from "@/components/ui/Link";
import { cn } from "@/utils/cn";
import { useId } from "react";

/**
 * Знак — плитка-иконка в градиенте палитры с белой головой кота (как app/icon.svg).
 * Цвета берутся из палитры пользователя, поэтому знак меняется вместе с ней.
 */
export function BrandMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("brand-fixed size-8 shrink-0", className)}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--c-primary)" }} />
          <stop offset="1" style={{ stopColor: "var(--c-violet)" }} />
        </linearGradient>
        <linearGradient id={`${id}-gl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${id}-bg)`} />
      <rect width="40" height="40" rx="11" fill={`url(#${id}-gl)`} />
      <rect x="0.5" y="0.5" width="39" height="39" rx="10.5" fill="none" stroke="#fff" strokeOpacity="0.18" />
      <g transform="translate(6.5 7.2) scale(0.27)">
        <path d="M18 44 L24 10 L42 30 Q50 27 58 30 L76 10 L82 44 Q86 84 50 90 Q14 84 18 44Z" fill="#fff" />
        <path d="M27 21 L31 37 L39 31Z M73 21 L69 37 L61 31Z" style={{ fill: "var(--c-primary)" }} opacity="0.35" />
        <ellipse cx="37" cy="57" rx="6.5" ry="8" fill="#0d1433" />
        <ellipse cx="63" cy="57" rx="6.5" ry="8" fill="#0d1433" />
        <circle cx="39.2" cy="53.8" r="2.3" fill="#fff" />
        <circle cx="65.2" cy="53.8" r="2.3" fill="#fff" />
        <path d="M45 69 L55 69 L50 74Z" fill="#ff8fb1" />
      </g>
    </svg>
  );
}

/** `compact`: true — только знак; "mobile" — надпись скрыта до 640 px (тесная шапка лендинга). */
export function Logo({ href = "/", compact, className }: { href?: string; compact?: boolean | "mobile"; className?: string }) {
  const { t } = useI18n();
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-control", className)} aria-label={t.shell.home}>
      <BrandMark />
      {compact !== true && (
        <span aria-hidden className={cn("text-[17px] font-bold tracking-[-0.02em] text-ink", compact === "mobile" && "hidden sm:inline")}>
          Code<span className="text-primary transition-colors duration-500">Quest</span>
        </span>
      )}
    </Link>
  );
}
