/** Формат ответов backend (docs/API.md, «Формат ответов»). */

export type ApiSuccess<T> = { data: T; meta?: unknown };

export type ApiErrorDetail = { path: string; message: string };

export type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown };
};
