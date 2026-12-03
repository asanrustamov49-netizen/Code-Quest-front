/** Объекты авторизации и профиля (backend docs/API.md, «Авторизация»). */

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

export type Profile = {
  avatar: string | null;
  locale: string;
  timezone: string;
  dailyGoalXp: number;
};

export type Stats = {
  xp: number;
  level: number;
  streakCurrent: number;
  streakBest: number;
  /** "YYYY-MM-DD" в часовом поясе пользователя или null. */
  lastActiveDate: string | null;
};

export type AuthResult = { token: string; user: User };

export type Me = { user: User; profile: Profile; stats: Stats };

export type RegisterBody = { email: string; password: string; name: string };
export type LoginBody = { email: string; password: string };
export type UpdateMeBody = Partial<{ name: string; avatar: string | null; timezone: string; dailyGoalXp: number }>;
