import type { Project, ProjectCompleteResult, ProjectDetail } from "@/types/project";
import { apiRequest } from "./client";

export function getProjects(signal?: AbortSignal): Promise<Project[]> {
  return apiRequest<Project[]>("/projects", { signal });
}

export function getProject(id: number, signal?: AbortSignal): Promise<ProjectDetail> {
  return apiRequest<ProjectDetail>(`/projects/${id}`, { signal });
}

/** `done` — отметка для каждого пункта чек-листа по порядку. */
export function updateChecklist(id: number, done: boolean[]): Promise<ProjectDetail> {
  return apiRequest<ProjectDetail>(`/projects/${id}/checklist`, { method: "PATCH", body: { done } });
}

export function completeProject(id: number, code: string): Promise<ProjectCompleteResult> {
  return apiRequest<ProjectCompleteResult>(`/projects/${id}/complete`, { method: "POST", body: { code } });
}
