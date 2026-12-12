import type ru from "../ru/achievements";
import { enPlural } from "../plural";

const en = {
  empty: "No achievements in the catalogue yet.",
  earnedOn: (date: string) => `Earned ${date}`,
  earned: "Earned",
  notEarned: "Not earned yet",
  ruler: (level: number, xp: number, next: number, left: number) => `Level ${level}, ${xp} XP. ${left} XP to level ${next}.`,
  lvl: (n: number) => `lv ${n}`,
  loadError: "Couldn't load achievements",
  loading: "Loading achievements",
  xpRules: "You earn XP for the first correct answer to a task, for lessons and for projects. Solving without mentor hints gives ×1.5.",
  stats: "Stats",
  xp: "Experience",
  allTime: "all time",
  streak: "Streak",
  days: (n: number) => `${n} ${enPlural(n, "day", "days")}`,
  best: (n: number) => `best: ${n} ${enPlural(n, "day", "days")}`,
  today: "Today",
  dayGoal: (xp: string) => `daily goal: ${xp} XP`,
  lessons: "Lessons",
  of: (a: number, b: number) => `${a} of ${b}`,
  course: (title: string) => `“${title}”`,
  noCourses: "no courses yet",
  title: "Achievements",
  earnedCount: "Earned",
  ofTotal: (n: number) => `of ${n}`,
} satisfies typeof ru;

export default en;
