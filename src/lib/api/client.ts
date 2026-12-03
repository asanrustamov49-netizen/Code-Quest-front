import type { ApiErrorBody, ApiErrorDetail, ApiSuccess } from "@/types/api";
import { clearToken, getToken, UNAUTHORIZED_EVENT } from "./token";

/**
 * Единственное место с `fetch`. Добавляет `Authorization: Bearer`, разбирает `{ data }` и
 * `{ error: { code, message, details? } }`, любую неудачу превращает в `ApiError`.
 */

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/+$/, "");

/** Ошибка API: `code` — для логики, `message` (на русском) — можно показывать пользователю. */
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

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** false — запрос без токена (вход, регистрация). По умолчанию токен добавляется, если есть. */
  auth?: boolean;
  signal?: AbortSignal;
};

function isErrorBody(value: unknown): value is ApiErrorBody {
  const error = (value as ApiErrorBody | null)?.error;
  return typeof error?.code === "string" && typeof error.message === "string";
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, signal } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, "NETWORK_ERROR", "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.");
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
    throw new ApiError(response.status, "UNKNOWN_ERROR", "Сервер ответил ошибкой. Попробуйте ещё раз.");
  }

  if (payload === null || typeof payload !== "object" || !("data" in payload)) {
    throw new ApiError(response.status, "INVALID_RESPONSE", "Сервер прислал неожиданный ответ.");
  }
  return (payload as ApiSuccess<T>).data;
}
