"use client";

import { ArrowRight, MessageCircleQuestion } from "lucide-react";
import { buttonClassName } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CatMascot } from "@/components/ui/CatMascot";
import Link from "@/components/ui/Link";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Вход в чат с котом-наставником: готовые вопросы открывают /mentor и сразу задают вопрос. */
export function MentorCard() {
  const { t } = useI18n();
  const c = t.dashboard.mentorCard;
  return (
    <Card variant="raised" padding="lg" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)] opacity-80" />
      <div className="relative flex items-center gap-5">
        <CatMascot mood="thinking" size={92} full className="hidden shrink-0 sm:block" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-ink">{c.title}</h2>
          <p className="mt-1 text-sm text-ink-2">{c.text}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {t.mentorPage.suggestions.slice(0, 3).map((q) => (
              <li key={q}>
                <Link
                  href={`/mentor?q=${encodeURIComponent(q)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink-2 transition-colors hover:border-primary hover:text-primary"
                >
                  <MessageCircleQuestion className="size-3.5" aria-hidden />
                  {q}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/mentor" className={buttonClassName({ variant: "secondary", size: "sm", className: "mt-4" })}>
            {c.open}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </Card>
  );
}
