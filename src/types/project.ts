/** Мини-проекты (backend docs/API.md, «Мини-проекты»). */

export type ProjectStatus = "locked" | "available" | "in_progress" | "completed";

export type Project = {
  id: number;
  slug: string;
  title: string;
  description: string;
  level: string;
  xpReward: number;
  position: number;
  requiredModule: { id: number; title: string } | null;
  status: ProjectStatus;
  completedAt: string | null;
};
