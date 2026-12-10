"use client";

import { Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GraduationCap } from "lucide-react";
import { Cover } from "@/components/ui/Art";
import { useSetCoursePublished } from "@/hooks/admin/useSetCoursePublished";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { AdminCourse } from "@/types/admin";

/** Курс в админке: статус и одна кнопка — опубликовать или снять с публикации. */
export function CourseRow({ course, onChanged }: { course: AdminCourse; onChanged: (course: AdminCourse) => void }) {
  const { t } = useI18n();
  const ad = t.admin;
  const { setPublished, status, error } = useSetCoursePublished();
  const published = course.status === "published";

  const toggle = async () => {
    const updated = await setPublished({ id: course.id, published: !published });
    if (updated) onChanged(updated);
  };

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
      <div className="aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-md border border-line sm:w-24">
        <Cover icon={<GraduationCap />} tone={published ? "primary" : "violet"} muted={!published} />
      </div>
      <div className="min-w-[12rem] flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-ink">{course.title}</h3>
          <Badge tone={published ? "success" : "warning"}>{ad.status[course.status]}</Badge>
        </div>
        <p className="mt-1 text-sm text-ink-3">{ad.courseMeta(course.modules, course.lessons)}</p>
        {error && (
          <p role="alert" className="mt-1.5 text-sm text-danger">
            {error.message}
          </p>
        )}
      </div>
      <Button
        className="max-sm:w-full"
        variant={published ? "secondary" : "primary"}
        size="sm"
        state={status}
        disabled={status === "loading"}
        icon={published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        onClick={() => void toggle()}
      >
        {published ? ad.unpublish : ad.publish}
      </Button>
    </li>
  );
}
