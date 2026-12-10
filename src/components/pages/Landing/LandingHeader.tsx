"use client";

import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { HeaderAuth } from "./AuthCtas";
import { useI18n } from "@/hooks/i18n/useI18n";


const LINKS = ["features", "cats", "path"] as const;

export function LandingHeader() {
  const { t } = useI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <Logo className="justify-self-start" compact="mobile" />
        <nav aria-label={t.landing.sectionsNav} className="hidden items-center gap-1 rounded-full border border-line bg-surface/70 p-1 lg:flex">
          {LINKS.map((link) => (
            <a key={link} href={`#${link}`} className="whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              {t.landing.links[link]}
            </a>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-1.5 sm:gap-3">
          <LocaleSwitcher />
          <ThemeToggle />
          <HeaderAuth />
        </div>
      </div>
    </header>
  );
}
