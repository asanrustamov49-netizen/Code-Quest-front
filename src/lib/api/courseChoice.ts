/**
 * Выбранный учеником курс (JavaScript или HTML и CSS) — в браузере, как токен. От него зависят главная,
 * «Карта курса» в меню, проекты и поиск. Если выбора нет или курс сняли с публикации — первый курс.
 */

const STORAGE_KEY = "codequest.course";

export function getChosenCourseId(): number | null {
  if (typeof window === "undefined") return null;
  const id = Number(window.localStorage.getItem(STORAGE_KEY));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function setChosenCourseId(id: number): void {
  window.localStorage.setItem(STORAGE_KEY, String(id));
}

export function pickCourse<T extends { id: number }>(courses: readonly T[]): T | undefined {
  const id = getChosenCourseId();
  return courses.find((c) => c.id === id) ?? courses[0];
}
