/** Курсы, карта уроков и прогресс (backend docs/API.md, «Курсы и карта прогресса», «Прогресс»). */

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export type CourseSummary = {
  id: number;
  slug: string;
  title: string;
  description: string;
  language: string;
  level: CourseLevel;
  lessonsCount: number;
  completedLessons: number;
  progressPercent: number;
};

export type LessonStatus = "completed" | "current" | "locked";

export type CourseLesson = {
  id: number;
  slug: string;
  title: string;
  position: number;
  xpReward: number;
  status: LessonStatus;
};

export type CourseModule = {
  id: number;
  slug: string;
  title: string;
  description: string;
  position: number;
  lessons: CourseLesson[];
};

export type CourseDetail = CourseSummary & { modules: CourseModule[] };

export type Progress = {
  courseId: number;
  percent: number;
  completedLessons: number[];
  lastLessonId: number | null;
  nextLessonId: number | null;
};
