import { apiRequest, apiUrl } from "./client";

/** Фото и обложка профиля (backend docs/API.md, «Фото и обложка профиля»). */
export type ProfileImageKind = "photo" | "cover";

/** Загружает картинку (тело — сам файл) и возвращает её полный адрес. */
export async function uploadProfileImage(kind: ProfileImageKind, file: Blob): Promise<string> {
  const { url } = await apiRequest<{ kind: ProfileImageKind; url: string }>(`/profile/images/${kind}`, { method: "PUT", file });
  return apiUrl(url);
}

export async function deleteProfileImage(kind: ProfileImageKind): Promise<void> {
  await apiRequest<{ kind: ProfileImageKind; url: null }>(`/profile/images/${kind}`, { method: "DELETE" });
}
