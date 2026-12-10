import type { AdminCourse, AdminOverview, AdminUser } from "@/types/admin";
import { apiRequest } from "./client";

export function getAdminOverview(signal?: AbortSignal): Promise<AdminOverview> {
  return apiRequest<AdminOverview>("/admin/overview", { signal });
}

/** Первые `limit` пользователей (новые — первыми); общее число — в `getAdminOverview`. */
export function getAdminUsers(limit = 100, signal?: AbortSignal): Promise<AdminUser[]> {
  return apiRequest<AdminUser[]>(`/admin/users?limit=${limit}`, { signal });
}

export function getAdminCourses(signal?: AbortSignal): Promise<AdminCourse[]> {
  return apiRequest<AdminCourse[]>("/admin/courses", { signal });
}

export function setCoursePublished(id: number, published: boolean): Promise<AdminCourse> {
  return apiRequest<AdminCourse>(`/admin/courses/${id}`, { method: "PATCH", body: { published } });
}
