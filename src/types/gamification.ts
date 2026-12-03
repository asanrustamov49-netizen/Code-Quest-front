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
