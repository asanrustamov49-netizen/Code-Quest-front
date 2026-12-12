import type { ApiErrorBody, ApiErrorDetail, ApiSuccess } from "@/types/api";
import { DEFAULT_LOCALE, hasLocale, type Locale } from "@/i18n/config";
import enErrors from "@/i18n/dictionaries/en/errors";
import kyErrors from "@/i18n/dictionaries/ky/errors";
import ruErrors from "@/i18n/dictionaries/ru/errors";
import { clearToken, getToken, UNAUTHORIZED_EVENT } from "./token";

/**
 * Единственное место с `fetch`. Добавляет `Authorization: Bearer`, разбирает `{ data }` и
 * `{ error: { code, message, details? } }`, любую неудачу превращает в `ApiError`.
 */

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

/** Ошибка API: `code` — для логики, `message` (на языке запроса) — можно показывать пользователю. */
/** Полный адрес ресурса API по пути из ответа backend (картинки профиля). */
export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Ошибки полей формы из `VALIDATION_ERROR`: `{ "body.email": "сообщение" }`. */
  fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    const result: Record<string, string> = {};
    for (const item of this.details as ApiErrorDetail[]) {
      if (typeof item?.path === "string" && typeof item.message === "string") result[item.path] ??= item.message;
    }
    return result;
  }
}

/** Язык страницы (атрибут lang у <html>): уходит в Accept-Language, на нём backend отвечает. */
export function currentLocale(): Locale {
  const lang = typeof document === "undefined" ? null : document.documentElement.lang;
  return hasLocale(lang) ? lang : DEFAULT_LOCALE;
}

const ERRORS = { ru: ruErrors, ky: kyErrors, en: enErrors };
const messages = () => ERRORS[currentLocale()];

/** Ошибка на случай, когда пойманное исключение — не ApiError. */
export function unknownError(): ApiError {
  return new ApiError(0, "UNKNOWN_ERROR", messages().unknown);
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Файл как тело запроса (Content-Type берётся из файла) — вместо `body`. */
  file?: Blob;
  /** false — запрос без токена (вход, регистрация). По умолчанию токен добавляется, если есть. */
  auth?: boolean;
  signal?: AbortSignal;
};

function isErrorBody(value: unknown): value is ApiErrorBody {
  const error = (value as ApiErrorBody | null)?.error;
  return typeof error?.code === "string" && typeof error.message === "string";
}

/**
 * Короткий кэш GET-запросов: при переходе между разделами те же данные (профиль, статистика,
 * курс) приходят мгновенно, а одинаковые запросы, ушедшие одновременно, склеиваются в один.
 * Любой изменяющий запрос (POST/PATCH/DELETE) сбрасывает кэш целиком — устаревших данных нет.
 */
const GET_TTL_MS = 5 * 60_000;
const getCache = new Map<string, { at: number; promise: Promise<unknown> }>();

function followSignal<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  return new Promise<T>((resolve, reject) => {
    const abort = () => reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
    if (signal.aborted) return abort();
    signal.addEventListener("abort", abort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", auth = true, signal } = options;
  if (method !== "GET") {
    getCache.clear();
    return send<T>(path, options);
  }
  const key = `${auth ? (getToken() ?? "") : "-"}|${currentLocale()}|${path}`;
  const hit = getCache.get(key);
  if (hit && Date.now() - hit.at < GET_TTL_MS) return followSignal(hit.promise as Promise<T>, signal);
  // запрос в кэше не привязан к signal вызывающего: отмена одного экрана не ломает другим общий ответ
  const promise = send<T>(path, { ...options, signal: undefined });
  getCache.set(key, { at: Date.now(), promise });
  promise.catch(() => getCache.delete(key));
  return followSignal(promise, signal);
}

async function send<T>(path: string, options: RequestOptions): Promise<T> {
  const { method = "GET", body, file, auth = true, signal } = options;
  const headers: Record<string, string> = { Accept: "application/json", "Accept-Language": currentLocale() };
  if (file) headers["Content-Type"] = file.type;
  else if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: file ?? (body === undefined ? undefined : JSON.stringify(body)),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, "NETWORK_ERROR", messages().network);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    if (isErrorBody(payload)) {
      const { code, message, details } = payload.error;
      throw new ApiError(response.status, code, message, details);
    }
    throw new ApiError(response.status, "UNKNOWN_ERROR", messages().server);
  }

  if (payload === null || typeof payload !== "object" || !("data" in payload)) {
    throw new ApiError(response.status, "INVALID_RESPONSE", messages().invalidResponse);
  }
  return (payload as ApiSuccess<T>).data;
}
