"use client";

import { LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useLogin } from "@/hooks/auth/useLogin";
import { FormAlert } from "./FormAlert";
import { PasswordInput } from "./PasswordInput";
import { apiFieldErrors, hasErrors, validateLogin, type FieldErrors } from "./validation";
import { useI18n } from "@/hooks/i18n/useI18n";

/** Вход. После успеха переход делает страница: она следит за появлением токена. */
export function LoginForm({ initialEmail }: { initialEmail: string }) {
  const { t } = useI18n();
  const { login, status, error } = useLogin();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateLogin({ email, password }, t.auth.validation);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;
    const result = await login({ email: email.trim(), password });
    if (!result) setPassword("");
  };

  const serverFields = error?.code === "VALIDATION_ERROR" ? apiFieldErrors(error.fieldErrors()) : {};
  const shownErrors = { ...serverFields, ...fieldErrors };
  const alert = error && error.code !== "VALIDATION_ERROR" ? error.message : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {alert && <FormAlert message={alert} />}
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        placeholder="name@mail.ru"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setFieldErrors((f) => ({ ...f, email: undefined }));
        }}
        error={shownErrors.email}
      />
      <PasswordInput
        label={t.auth.password}
        name="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setFieldErrors((f) => ({ ...f, password: undefined }));
        }}
        error={shownErrors.password}
      />
      <Button type="submit" size="lg" fullWidth state={status} icon={<LogIn className="size-4" />} className="mt-1">
        {t.auth.login[status === "loading" || status === "success" ? status : "idle"]}
      </Button>
    </form>
  );
}
