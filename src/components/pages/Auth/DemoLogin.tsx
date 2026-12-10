"use client";

import { Presentation, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useLogin } from "@/hooks/auth/useLogin";
import { FormAlert } from "./FormAlert";

/**
 * Быстрый вход для показа (backend: `npm run seed` с DEMO_USER_PASSWORD / ADMIN_USER_PASSWORD).
 * Кнопка видна, только если задан её NEXT_PUBLIC_-пароль: значение попадает в бандл,
 * поэтому там — только пароли демо-аккаунтов, не настоящие. Роль admin проверяет backend.
 */
const ACCOUNTS = [
  {
    key: "student",
    email: process.env.NEXT_PUBLIC_DEMO_EMAIL || "demo@codequest.dev",
    password: process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "",
    icon: Presentation,
  },
  {
    key: "admin",
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "admin@codequest.dev",
    password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD ?? "",
    icon: ShieldCheck,
  },
] as const;

export function DemoLogin() {
  const { t } = useI18n();
  const { login, status, error } = useLogin();
  const accounts = ACCOUNTS.filter((account) => account.password);
  // Какая кнопка нажата: состояние загрузки и успеха показывает только она.
  const [active, setActive] = useState<string | null>(null);
  if (accounts.length === 0) return null;

  return (
    <div className="mt-6 flex flex-col gap-3 border-t border-dashed border-line-strong pt-5">
      <p className="text-center text-sm text-ink-3">{t.auth.demo.title}</p>
      {error && <FormAlert message={error.message} />}
      <div className={accounts.length > 1 ? "grid gap-2 sm:grid-cols-2" : "flex"}>
        {accounts.map(({ key, email, password, icon: Icon }) => (
          <Button
            key={key}
            variant="secondary"
            className="w-full"
            icon={<Icon className="size-4" />}
            state={active === key ? status : "idle"}
            disabled={status === "loading" || status === "success"}
            onClick={() => {
              setActive(key);
              void login({ email, password });
            }}
          >
            {t.auth.demo[key]}
          </Button>
        ))}
      </div>
    </div>
  );
}
