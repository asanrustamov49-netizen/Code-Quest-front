"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { safeNextPath } from "@/utils/authRedirect";
import { cn } from "@/utils/cn";
import { AuthAside } from "./AuthAside";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";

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

  useEffect(() => {
    if (hasToken) router.replace(safeNextPath(next));
  }, [hasToken, next, router]);

  const switchTo = (target: Mode, withEmail = email) => {
    setEmail(withEmail);
    setMode(target);
  };

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-paper-grid">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-1">
          <Link href="/" className="inline-flex h-9 items-center gap-1.5 rounded-control px-3 text-sm text-ink-2 hover:bg-sunken hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            На главную
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-16">
        <AuthAside mode={mode} />

        <Card variant="raised" padding="lg" className="w-full max-w-md justify-self-center lg:max-w-none">
          <h1 className="text-2xl font-semibold text-ink">{mode === "login" ? "Вход в CodeQuest" : "Регистрация"}</h1>
          <p className="mt-1.5 text-ink-2">
            {mode === "login" ? "Продолжите с того места, где остановились." : "Прогресс, XP и серия сохранятся в вашем аккаунте."}
          </p>

          <div role="tablist" aria-label="Вход или регистрация" className="mt-6 grid grid-cols-2 gap-1 rounded-control bg-sunken p-1">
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
                {tab === "login" ? "Вход" : "Регистрация"}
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
            {mode === "login" ? "Ещё нет аккаунта? " : "Уже есть аккаунт? "}
            <button
              type="button"
              onClick={() => switchTo(mode === "login" ? "register" : "login")}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              {mode === "login" ? "Зарегистрироваться" : "Войти"}
            </button>
          </p>
        </Card>
      </main>
    </div>
  );
}
