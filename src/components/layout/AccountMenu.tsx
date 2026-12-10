"use client";

import { ChevronsUpDown, GraduationCap, LogOut, Settings, ShieldCheck, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { stripLocale } from "@/i18n/config";
import { Avatar } from "@/components/ui/Avatar";
import Link from "@/components/ui/Link";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";
import type { ShellUser } from "./Header";

const ITEM =
  "flex h-10 w-full items-center gap-3 rounded-control px-3 text-left text-sm transition-colors outline-none focus-visible:bg-sunken focus-visible:ring-2 focus-visible:ring-focus";

/**
 * Карточка пользователя внизу сайдбара: по нажатию справа открывается меню аккаунта —
 * имя, почта, роль, «Мой профиль», «Настройки» и выход. Закрывается по Esc, клику мимо и выбору пункта.
 */
export function AccountMenu({ user, onLogout }: { user: ShellUser; onLogout?: () => void }) {
  const { t } = useI18n();
  const s = t.shell;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
      const i = items.indexOf(document.activeElement as HTMLElement);
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      e.preventDefault();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const admin = user.role === "admin";
  const path = stripLocale(usePathname());
  const here = path.startsWith("/profile") || path.startsWith("/settings");
  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <button
        ref={buttonRef}
        type="button"
        data-account-menu=""
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={s.accountMenu}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "sb-account flex w-full min-w-0 items-center gap-3 rounded-control p-1.5 text-left transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          (open || here) && "bg-sunken",
          here && "ring-1 ring-line",
        )}
      >
        <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="sm" />
        <span className="sb-hide min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{user.name}</span>
          <span className="block truncate text-xs text-ink-3">{s.profile}</span>
        </span>
        <ChevronsUpDown className="sb-hide size-4 shrink-0 text-ink-3" aria-hidden />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={s.accountMenu}
          className="animate-menu-in fixed bottom-4 left-[calc(var(--sb-w)+12px)] z-50 w-72 overflow-hidden rounded-panel border border-line bg-surface p-1.5 shadow-[0_16px_40px_-12px_rgb(15_23_60/0.28)]"
        >
          <div className="flex items-center gap-3 px-3 pt-2.5 pb-3">
            <Avatar name={user.name} avatar={user.avatar} photo={user.photo} size="md" />
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{user.name}</p>
              {user.email && <p className="truncate text-sm text-ink-3">{user.email}</p>}
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs text-ink-2">
                {admin ? <ShieldCheck className="size-3.5" aria-hidden /> : <GraduationCap className="size-3.5" aria-hidden />}
                {admin ? s.role.admin : s.role.student}
              </span>
            </div>
          </div>
          <div className="my-1 h-px bg-line" />
          <Link href="/profile" role="menuitem" onClick={close} className={cn(ITEM, "text-ink hover:bg-sunken")}>
            <UserRound className="size-[18px] text-ink-3" aria-hidden />
            {s.myProfile}
          </Link>
          <Link href="/settings" role="menuitem" onClick={close} className={cn(ITEM, "text-ink hover:bg-sunken")}>
            <Settings className="size-[18px] text-ink-3" aria-hidden />
            {s.settings}
          </Link>
          {onLogout && (
            <>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  close();
                  onLogout();
                }}
                className={cn(ITEM, "text-danger hover:bg-danger-soft")}
              >
                <LogOut className="size-[18px]" aria-hidden />
                {s.logoutFull}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
