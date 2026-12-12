/** Уроки и задания (backend docs/API.md, «Уроки и задания», «Прогресс»). */

export type ExerciseType = "choice" | "concept" | "fill_blank" | "predict_output" | "code" | "fix_bug";

export type ExerciseTest = { name: string; call: string; expected: unknown };

export type Exercise = {
  id: number;
  lessonId: number | null;
  slug: string;
  type: ExerciseType;
  position: number;
  xpReward: number;
  prompt: string;
  starterCode: string | null;
  choices: string[] | null;
  tests: ExerciseTest[] | null;
};

export type LessonExercise = Exercise & { solved: boolean };

export type Lesson = {
  id: number;
  courseId: number;
  moduleId: number;
  /** Язык курса: от него зависят редактор, просмотр страницы и проверка. */
  language: "javascript" | "html";
  slug: string;
  title: string;
  position: number;
  xpReward: number;
  status: "completed" | "current";
  contentMd: string;
  exercises: LessonExercise[];
};

export type ExerciseAnswer = { index: number } | { values: string[] } | { output: string } | { code: string };

export type EarnedAchievement = { code: string; title: string; description: string; icon: string };

export type Reward = { xpAwarded: number; levelUp: boolean; newAchievements: EarnedAchievement[] };

/** Результат теста задания с кодом. У скрытого — только `name` («Скрытый тест N») и `passed`. */
export type TestResult = {
  name: string;
  passed: boolean;
  hidden: boolean;
  expected?: unknown;
  /** Нет поля — значение не вычислено или `undefined`. */
  actual?: unknown;
  error?: string;
};

export type SubmitStatus = "passed" | "failed" | "error" | "timeout";

export type SubmitResult = Reward & {
  status: SubmitStatus;
  passed: boolean;
  feedback: string;
  lessonCompleted: boolean;
  /** Только `code` / `fix_bug`. */
  tests?: TestResult[];
  /** Только `code` / `fix_bug`: вывод `console.log`. */
  output?: string;
};

export type LessonCompleteResult = Reward & { lessonId: number; status: "completed"; nextLessonId: number | null };
