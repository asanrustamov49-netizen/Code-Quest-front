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
  xpRules: "XP — тажрыйба упайлары. Алар чечилген тапшырма, өтүлгөн сабак жана тапшырылган долбоор үчүн берилет. Кеңешсиз чечсеңиз — XP бир жарым эсе көп.",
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
