/** Объекты авторизации и профиля (backend docs/API.md, «Авторизация»). */

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

export type UserRole = "student" | "admin";

export type Profile = {
  avatar: string | null;
  /** Полный адрес своего фото или null (lib/api достраивает путь backend до адреса). */
  photoUrl: string | null;
  /** Полный адрес обложки или null. */
  coverUrl: string | null;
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

/** `role` приходит только в /auth/me (миграция 012 backend). */
export type Me = { user: User & { role: UserRole }; profile: Profile; stats: Stats };

export type RegisterBody = { email: string; password: string; name: string };
export type LoginBody = { email: string; password: string };
export type UpdateMeBody = Partial<{ name: string; avatar: string | null; locale: "ky" | "ru" | "en"; timezone: string; dailyGoalXp: number }>;
