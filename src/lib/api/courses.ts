import type { CourseDetail, CourseSummary, Progress } from "@/types/course";
import { apiRequest } from "./client";

export function getCourses(signal?: AbortSignal): Promise<CourseSummary[]> {
  return apiRequest<CourseSummary[]>("/courses", { signal });
}

export function getCourse(id: number, signal?: AbortSignal): Promise<CourseDetail> {
  return apiRequest<CourseDetail>(`/courses/${id}`, { signal });
}

export function getProgress(courseId: number, signal?: AbortSignal): Promise<Progress> {
  return apiRequest<Progress>(`/progress?courseId=${courseId}`, { signal });
}
