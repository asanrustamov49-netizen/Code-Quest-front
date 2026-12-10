"use client";

import { useAuthAction } from "@/hooks/auth/useAuthAction";
import { setCoursePublished } from "@/lib/api/admin";

function request({ id, published }: { id: number; published: boolean }) {
  return setCoursePublished(id, published);
}

/** PATCH /admin/courses/:id — публикация курса или снятие с публикации. */
export function useSetCoursePublished() {
  const { run, status, error } = useAuthAction(request);
  return { setPublished: run, status, error };
}
