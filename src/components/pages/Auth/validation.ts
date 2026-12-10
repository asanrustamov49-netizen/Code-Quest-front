import type { Dictionary } from "@/i18n/dictionaries";
/**
 * Проверка формы до запроса — те же правила, что у backend (docs/API.md, «Авторизация»).
 * Backend всё равно проверяет сам; здесь — чтобы ученик сразу видел, что исправить.
 */

export type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ValidationMessages = Dictionary["auth"]["validation"];

function emailError(email: string, m: ValidationMessages): string | undefined {
  const value = email.trim();
  if (!value) return m.emailRequired;
  if (value.length > 254 || !EMAIL_RE.test(value)) return m.emailInvalid;
  return undefined;
}

export function validateLogin(values: { email: string; password: string }, m: ValidationMessages): FieldErrors {
  const errors: FieldErrors = {};
  const email = emailError(values.email, m);
  if (email) errors.email = email;
  if (!values.password) errors.password = m.passwordRequired;
  return errors;
}

export function validateRegister(values: { name: string; email: string; password: string }, m: ValidationMessages): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = m.nameRequired;
  else if (name.length > 100) errors.name = m.nameTooLong;
  const email = emailError(values.email, m);
  if (email) errors.email = email;
  if (values.password.length < 8) errors.password = m.passwordShort;
  else if (new TextEncoder().encode(values.password).length > 72) {
    errors.password = m.passwordLong;
  }
  return errors;
}

/** Ошибки полей из ответа API (`VALIDATION_ERROR`, путь `body.email` → поле `email`). */
export function apiFieldErrors(fields: Record<string, string>): FieldErrors {
  const errors: FieldErrors = {};
  for (const key of ["name", "email", "password"] as const) {
    const message = fields[`body.${key}`];
    if (message) errors[key] = message;
  }
  return errors;
}

export const hasErrors = (errors: FieldErrors) => Object.keys(errors).length > 0;
