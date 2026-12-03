import type { AuthResult, LoginBody, Me, RegisterBody, UpdateMeBody } from "@/types/auth";
import { apiRequest } from "./client";
import { clearToken, setToken } from "./token";

/** Запросы авторизации и профиля (backend docs/API.md, «Авторизация»). */

export async function register(body: RegisterBody): Promise<AuthResult> {
  const result = await apiRequest<AuthResult>("/auth/register", { method: "POST", body, auth: false });
  setToken(result.token);
  return result;
}

export async function login(body: LoginBody): Promise<AuthResult> {
  const result = await apiRequest<AuthResult>("/auth/login", { method: "POST", body, auth: false });
  setToken(result.token);
  return result;
}

/** Выход — только на клиенте: эндпоинта нет, токен просто удаляется. */
export function logout(): void {
  clearToken();
}

export function getMe(signal?: AbortSignal): Promise<Me> {
  return apiRequest<Me>("/auth/me", { signal });
}

export function updateMe(body: UpdateMeBody): Promise<Me> {
  return apiRequest<Me>("/auth/me", { method: "PATCH", body });
}
