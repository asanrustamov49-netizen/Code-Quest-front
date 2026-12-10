"use client";

import { BookOpen, CircleCheck, LockOpen, Trophy, type LucideIcon } from "lucide-react";
import type { NotificationKind } from "@/hooks/notifications/useNotifications";
import { cn } from "@/utils/cn";

export const NOTIFICATION_ICON: Record<NotificationKind, LucideIcon> = { achievement: Trophy, project: CircleCheck, unlock: LockOpen, lesson: BookOpen };
const TONE: Record<NotificationKind, string> = {
  achievement: "bg-warning-soft text-warning",
  project: "bg-success-soft text-success",
  unlock: "bg-violet-soft text-violet",
  lesson: "bg-primary-soft text-primary",
};

/** Кружок с иконкой типа уведомления и точкой «не прочитано». */
export function NotificationIcon({ kind, unread }: { kind: NotificationKind; unread: boolean }) {
  const Icon = NOTIFICATION_ICON[kind];
  return (
    <span className={cn("relative grid size-9 shrink-0 place-items-center rounded-full", TONE[kind])} aria-hidden>
      <Icon className="size-[18px]" />
      {unread && <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface bg-primary" />}
    </span>
  );
}
