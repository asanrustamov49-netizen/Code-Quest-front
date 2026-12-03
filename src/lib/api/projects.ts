import type { Project } from "@/types/project";
import { apiRequest } from "./client";

export function getProjects(signal?: AbortSignal): Promise<Project[]> {
  return apiRequest<Project[]>("/projects", { signal });
}
