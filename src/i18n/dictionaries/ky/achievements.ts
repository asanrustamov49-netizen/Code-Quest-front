import type ru from "../ru/achievements";

const ky = {
  empty: "Жетишкендиктердин тизмеси азырынча бош.",
  earnedOn: (date: string) => `${date} алынды`,
  earned: "Алынды",
  notEarned: "Азырынча алына элек",
  ruler: (level: number, xp: number, next: number, left: number) => `${level}-деңгээл, ${xp} XP. ${next}-деңгээлге чейин ${left} XP калды.`,
  lvl: (n: number) => `${n}-д.`,
  loadError: "Жетишкендиктерди жүктөй алган жокпуз",
  loading: "Жетишкендиктер жүктөлүүдө",
  xpRules: "XP тапшырманы биринчи жолу чечкенде, сабак жана долбоор бүткөндө берилет. Устаттын кеңешисиз чечилген тапшырма — ×1,5.",
  stats: "Статистика",
  xp: "Тажрыйба",
  allTime: "бардык убакыт ичинде",
  streak: "Катар күндөр",
  days: (n: number) => `${n} күн`,
  best: (n: number) => `рекорд: ${n} күн`,
  today: "Бүгүн",
  dayGoal: (xp: string) => `күндүк максат — ${xp} XP`,
  lessons: "Сабактар",
  of: (a: number, b: number) => `${b} ичинен ${a}`,
  course: (title: string) => `«${title}» курсу`,
  noCourses: "азырынча курс жок",
  title: "Жетишкендиктер",
  earnedCount: "Алынды",
  ofTotal: (n: number) => `/ ${n}`,
} satisfies typeof ru;

export default ky;
