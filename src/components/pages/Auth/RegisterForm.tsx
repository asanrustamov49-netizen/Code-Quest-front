"use client";

import { UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useRegister } from "@/hooks/auth/useRegister";
import { FormAlert } from "./FormAlert";
import { PasswordInput } from "./PasswordInput";
import { apiFieldErrors, hasErrors, validateRegister, type FieldErrors } from "./validation";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = {
  initialEmail: string;
  /** Email уже занят — перейти ко входу с этим адресом. */
  onSwitchToLogin: (email: string) => void;
};

export function RegisterForm({ initialEmail, onSwitchToLogin }: Props) {
  const { t } = useI18n();
  const { register, status, error } = useRegister();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateRegister({ name, email, password }, t.auth.validation);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;
    await register({ name: name.trim(), email: email.trim(), password });
  };

  const serverFields = error?.code === "VALIDATION_ERROR" ? apiFieldErrors(error.fieldErrors()) : {};
  const emailTaken = error?.code === "EMAIL_TAKEN";
  const shownErrors = { ...serverFields, ...(emailTaken && error ? { email: error.message } : {}), ...fieldErrors };
  const alert = error && error.code !== "VALIDATION_ERROR" && !emailTaken ? error.message : null;

  const clear = (field: keyof FieldErrors) => setFieldErrors((f) => ({ ...f, [field]: undefined }));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {alert && <FormAlert message={alert} />}
      <Input
        label={t.auth.name}
        name="name"
        autoComplete="name"
        placeholder={t.auth.namePlaceholder}
        maxLength={100}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          clear("name");
        }}
        error={shownErrors.name}
      />
      <div className="flex flex-col gap-1.5">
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
            clear("email");
          }}
          error={shownErrors.email}
        />
        {emailTaken && (
          <button
            type="button"
            onClick={() => onSwitchToLogin(email.trim())}
            className="self-start text-sm font-medium text-primary underline-offset-2 hover:underline"
          >
            {t.auth.loginWithEmail}
          </button>
        )}
      </div>
      <PasswordInput
        label={t.auth.password}
        name="new-password"
        autoComplete="new-password"
        hint={t.auth.passwordHint}
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          clear("password");
        }}
        error={shownErrors.password}
      />
      <Button type="submit" size="lg" fullWidth state={status} icon={<UserPlus className="size-4" />} className="mt-1">
        {t.auth.register[status === "loading" || status === "success" ? status : "idle"]}
      </Button>
    </form>
  );
}
