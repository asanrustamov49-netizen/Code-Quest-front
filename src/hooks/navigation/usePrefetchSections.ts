"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getArena } from "@/lib/api/arena";
import { getMe } from "@/lib/api/auth";
import { getCourse, getCourses, getProgress } from "@/lib/api/courses";
import { getAchievements, getStats } from "@/lib/api/gamification";
import { getProjects } from "@/lib/api/projects";
import { getToken } from "@/lib/api/token";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Когда в последний раз прогревали данные разделов (раз в несколько минут, не на каждой странице). */
let warmedAt = 0;
const WARM_EVERY_MS = 4 * 60_000;

/**
 * Заранее, в простое браузера, подгружает страницы меню и их данные — переход по сайдбару
 * открывает раздел сразу, без загрузки: код страницы уже скачан, ответы API лежат в кэше client.ts.
 */
export function usePrefetchSections(hrefs: string[], courseId: number | null) {
  const router = useRouter();
  const { path } = useI18n();
  const key = hrefs.join("|");

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => {
      for (const href of key.split("|")) if (href) router.prefetch(path(href));
      if (!getToken() || Date.now() - warmedAt < WARM_EVERY_MS) return;
      warmedAt = Date.now();
      const quiet = (p: Promise<unknown>) => p.catch(() => undefined);
      quiet(getMe());
      quiet(getStats());
      quiet(getAchievements());
      quiet(getProjects());
      quiet(getArena());
      quiet(getCourses());
      if (courseId !== null) {
        quiet(getCourse(courseId));
        quiet(getProgress(courseId));
      }
    });
    return () => cancel(handle as number);
  }, [key, courseId, path, router]);
}
