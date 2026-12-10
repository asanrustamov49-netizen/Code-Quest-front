import type { AuthResult, LoginBody, Me, RegisterBody, UpdateMeBody } from "@/types/auth";
import { apiRequest, apiUrl } from "./client";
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

/** backend отдаёт пути картинок (`/profile/images/...`) — превращаем в полные адреса для `<img src>`. */
function withImageUrls(me: Me): Me {
  const abs = (path: string | null) => (path ? apiUrl(path) : null);
  return { ...me, profile: { ...me.profile, photoUrl: abs(me.profile.photoUrl), coverUrl: abs(me.profile.coverUrl) } };
}

export async function getMe(signal?: AbortSignal): Promise<Me> {
  return withImageUrls(await apiRequest<Me>("/auth/me", { signal }));
}

export async function updateMe(body: UpdateMeBody): Promise<Me> {
  return withImageUrls(await apiRequest<Me>("/auth/me", { method: "PATCH", body }));
}
