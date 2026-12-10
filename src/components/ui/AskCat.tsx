"use client";

import { MessageCircleQuestion } from "lucide-react";
import { buttonClassName } from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import { useI18n } from "@/hooks/i18n/useI18n";
import { saveMentorDraft } from "@/hooks/mentor/mentorDraft";
import { cn } from "@/utils/cn";

/**
 * «Спросить кота»: открывает наставника с готовым вопросом в поле ввода.
 * Вопрос не отправляется сам — ученик может его поправить или стереть.
 */
export function AskCat({ prompt, className, label }: { prompt: string; className?: string; label?: string }) {
  const { t } = useI18n();
  return (
    <Link
      href="/mentor"
      onClick={() => saveMentorDraft(prompt)}
      title={t.askCat.title}
      className={cn(buttonClassName({ variant: "secondary", size: "sm" }), "shrink-0", className)}
    >
      <MessageCircleQuestion className="size-4 text-primary" aria-hidden />
      {label ?? t.askCat.label}
    </Link>
  );
}
