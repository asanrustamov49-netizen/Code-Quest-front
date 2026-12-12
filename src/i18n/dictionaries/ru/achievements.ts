import { ruPlural } from "../plural";

const ru = {
  empty: "Каталог достижений пока пуст.",
  earnedOn: (date: string) => `Получено ${date}`,
  earned: "Получено",
  notEarned: "Ещё не получено",
  ruler: (level: number, xp: number, next: number, left: number) => `Уровень ${level}, ${xp} XP. До уровня ${next} — ${left} XP.`,
  lvl: (n: number) => `ур. ${n}`,
  loadError: "Не удалось загрузить достижения",
  loading: "Загружаем достижения",
  xpRules: "XP дают первое решение задания, урок и проект. Задание без подсказок наставника — ×1,5.",
  stats: "Статистика",
  xp: "Опыт",
  allTime: "за всё время",
  streak: "Серия",
  days: (n: number) => `${n} ${ruPlural(n, ["день", "дня", "дней"])}`,
  best: (n: number) => `рекорд: ${n} ${ruPlural(n, ["день", "дня", "дней"])}`,
  today: "Сегодня",
  dayGoal: (xp: string) => `цель дня — ${xp} XP`,
  lessons: "Уроки",
  of: (a: number, b: number) => `${a} из ${b}`,
  course: (title: string) => `курс «${title}»`,
  noCourses: "курсов пока нет",
  title: "Достижения",
  earnedCount: "Получено",
  ofTotal: (n: number) => `из ${n}`,
};

export default ru;
