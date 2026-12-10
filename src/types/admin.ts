import type { UserRole } from "./auth";

/** Ответы `/admin/*` (backend docs/API.md, «Админка»). */
export type AdminOverview = {
  users: { total: number; admins: number; newLast7Days: number; activeToday: number };
  courses: { total: number; published: number; drafts: number };
  lessons: number;
  submissions: number;
};

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  xp: number;
  level: number;
  lastActiveDate: string | null;
};

export type CourseStatus = "draft" | "published";

export type AdminCourse = {
  id: number;
  slug: string;
  title: string;
  level: string;
  status: CourseStatus;
  modules: number;
  lessons: number;
};
