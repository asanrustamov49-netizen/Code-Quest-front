"use client";

import { useI18n } from "@/hooks/i18n/useI18n";
import { Logo } from "./Logo";

/** Подвал публичных страниц. */
export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p className="text-sm text-ink-3">{t.shell.footer}</p>
      </div>
    </footer>
  );
}
