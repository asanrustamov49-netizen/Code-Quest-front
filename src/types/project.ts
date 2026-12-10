/** Мини-проекты (backend docs/API.md, «Мини-проекты»). */

import type { ExerciseTest, Reward, SubmitStatus, TestResult } from "./lesson";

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

export type ChecklistItem = { text: string; done: boolean };

export type ProjectDetail = Project & {
  checklist: ChecklistItem[];
  starterCode: string;
  /** Тесты проекта — все открытые, скрытых у проектов нет. */
  tests: ExerciseTest[];
  /** Последний сданный код; после завершения — последней успешной сдачи. */
  submittedCode: string | null;
};

export type ProjectCompleteResult = Reward & {
  status: SubmitStatus;
  passed: boolean;
  feedback: string;
  tests: TestResult[];
  output: string;
  /** Эта сдача впервые завершила проект. */
  projectCompleted: boolean;
};
