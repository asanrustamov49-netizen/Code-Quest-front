"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import { getNavItems, isActive } from "./navigation";

/** Нижняя панель на телефоне: пять главных разделов под большой палец. */
export function MobileNav({ courseId }: { courseId: number | null }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Разделы"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {getNavItems(courseId)
          .filter((item) => item.mobile)
          .map(({ href, label, icon: Icon, available }) => {
            if (!available) {
              return (
                <li key={label}>
                  <span
                    aria-disabled="true"
                    title={`${label} — скоро`}
                    className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] leading-none text-ink-3 opacity-60"
                  >
                    <span className="grid h-7 w-12 place-items-center">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    {label}
                  </span>
                </li>
              );
            }
            const active = isActive(pathname, href);
            return (
              <li key={label}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 text-[11px] leading-none",
                    active ? "font-medium text-primary" : "text-ink-3",
                  )}
                >
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-primary-soft")}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
