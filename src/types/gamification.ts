/** XP, серия, дневная цель и достижения (backend docs/API.md, «Геймификация»). */

export type GameStats = {
  xp: number;
  level: number;
  xpToNextLevel: number;
  streakCurrent: number;
  streakBest: number;
  todayXp: number;
  dailyGoalXp: number;
};

export type Achievement = {
  code: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt: string | null;
};

/** `GET /stats/activity`: XP по дням за 365 дней. Даты `YYYY-MM-DD` в поясе пользователя. */
export type Activity = {
  today: string;
  from: string;
  /** Последний день периода: `today` или 31 декабря `year`. */
  to: string;
  /** Календарный год; `null` — последние 365 дней. */
  year: number | null;
  /** Годы с XP и текущий, по убыванию — для переключателя. */
  years: number[];
  /** Только дни с XP, по возрастанию даты. */
  days: { date: string; xp: number }[];
};
