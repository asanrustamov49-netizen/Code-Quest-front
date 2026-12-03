/**
 * Хранение JWT в браузере. Cookies backend не использует (docs/API.md, «Авторизация»):
 * токен уходит заголовком `Authorization: Bearer`. На сервере (SSR) токена нет.
 */

const STORAGE_KEY = "codequest.token";

/** Событие на `window`: токен удалён после `401` — хук авторизации отправит на `/auth`. */
export const UNAUTHORIZED_EVENT = "codequest:unauthorized";

/** Событие на `window`: токен записан или удалён (вход, выход) — для подписки интерфейса. */
export const TOKEN_CHANGE_EVENT = "codequest:token-change";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEY);
}

export function setToken(token: string): void {
  window.localStorage.setItem(STORAGE_KEY, token);
  window.dispatchEvent(new Event(TOKEN_CHANGE_EVENT));
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(TOKEN_CHANGE_EVENT));
}
