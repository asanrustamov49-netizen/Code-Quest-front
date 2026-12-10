"use client";

import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { ProjectStatus } from "@/types/project";

const TONE: Record<ProjectStatus, "neutral" | "primary" | "warning" | "success"> = {
  locked: "neutral",
  available: "primary",
  in_progress: "warning",
  completed: "success",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const { t } = useI18n();
  return <Badge tone={TONE[status]}>{t.projects.status[status]}</Badge>;
}
