"use client";

import { ArrowLeft } from "lucide-react";
import Link from "@/components/ui/Link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { safeNextPath } from "@/utils/authRedirect";
import { cn } from "@/utils/cn";
import { AuthAside } from "./AuthAside";
import { DemoLogin } from "./DemoLogin";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { useI18n } from "@/hooks/i18n/useI18n";

type Mode = "login" | "register";

/**
 * Вход и регистрация. Токен появился (успешный вход/регистрация или ученик уже вошёл) →
 * переход на `next` (защищённая страница, с которой отправили на вход) или на главную.
 */
export default function Auth({ initialMode, next }: { initialMode: Mode; next: string | null }) {
  const router = useRouter();
  const hasToken = useHasToken();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const tabsId = useId();
  const { t, path } = useI18n();

  useEffect(() => {
    if (hasToken) router.replace(path(safeNextPath(next)));
  }, [hasToken, next, path, router]);

  const switchTo = (target: Mode, withEmail = email) => {
    setEmail(withEmail);
    setMode(target);
  };

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-paper">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          {/* На узком экране — только стрелка: подпись на ky не помещается рядом с логотипом и переносится. */}
          <Link href="/" className="inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-control px-2 text-sm whitespace-nowrap text-ink-2 hover:bg-sunken hover:text-ink sm:px-3">
            <ArrowLeft className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">{t.auth.toHome}</span>
          </Link>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-16">
        <AuthAside mode={mode} />

        <Card variant="raised" padding="lg" className="w-full max-w-md justify-self-center lg:max-w-none">
          <h1 className="text-2xl font-semibold text-ink">{t.auth.title[mode]}</h1>
          <p className="mt-1.5 text-ink-2">
            {t.auth.lead[mode]}
          </p>

          <div role="tablist" aria-label={t.auth.tabs} className="mt-6 grid grid-cols-2 gap-1 rounded-control bg-sunken p-1">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                id={`${tabsId}-${tab}`}
                aria-selected={mode === tab}
                aria-controls={`${tabsId}-panel`}
                onClick={() => switchTo(tab)}
                className={cn(
                  "h-9 rounded-md text-sm font-medium transition-colors",
                  mode === tab ? "bg-surface text-ink shadow-[0_1px_0_var(--c-line-strong)]" : "text-ink-3 hover:text-ink",
                )}
              >
                {t.auth.tab[tab]}
              </button>
            ))}
          </div>

          <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${mode}`} className="mt-6">
            {mode === "login" ? (
              <LoginForm key="login" initialEmail={email} />
            ) : (
              <RegisterForm key="register" initialEmail={email} onSwitchToLogin={(value) => switchTo("login", value)} />
            )}
          </div>

          <p className="mt-6 text-center text-sm text-ink-2">
            {t.auth.switchQuestion[mode]}
            <button
              type="button"
              onClick={() => switchTo(mode === "login" ? "register" : "login")}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              {t.auth.switchAction[mode]}
            </button>
          </p>
          <DemoLogin />
        </Card>
      </main>
    </div>
  );
}
