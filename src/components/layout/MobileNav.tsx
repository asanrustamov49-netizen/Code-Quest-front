"use client";

import Link from "@/components/ui/Link";
import { NavPendingSpinner } from "./NavProgress";
import { usePathname } from "next/navigation";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";
import { getNavItems, isActive } from "./navigation";

/** Нижняя панель на телефоне: пять главных разделов под большой палец. */
export function MobileNav({ courseId }: { courseId: number | null }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      aria-label={t.nav.label}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {getNavItems(courseId)
          .filter((item) => item.mobile)
          .map(({ href, key, icon: Icon, available }) => {
            const label = t.nav[key];
            const short = t.nav.short[key] ?? label;
            if (!available) {
              return (
                <li key={label}>
                  <span
                    aria-disabled="true"
                    aria-label={t.nav.soonTitle(label)}
                    title={t.nav.soonTitle(label)}
                    className="flex h-16 flex-col items-center justify-center gap-1 text-center text-[11px] leading-tight text-ink-3"
                  >
                    <span className="grid h-7 w-12 place-items-center">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    {short}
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
                  aria-label={label}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 py-1 text-center text-[11px] leading-tight",
                    active ? "font-medium text-primary" : "text-ink-3",
                  )}
                >
                  <span className={cn("relative grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-primary-soft")}>
                    <Icon className="size-5" aria-hidden />
                    <NavPendingSpinner className="absolute -top-0.5 right-0.5 size-3.5" />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
