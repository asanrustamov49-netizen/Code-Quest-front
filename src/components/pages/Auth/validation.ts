/**
 * Проверка формы до запроса — те же правила, что у backend (docs/API.md, «Авторизация»).
 * Backend всё равно проверяет сам; здесь — чтобы ученик сразу видел, что исправить.
 */

export type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Введите email";
  if (value.length > 254 || !EMAIL_RE.test(value)) return "Проверьте email: нужен адрес вида name@mail.ru";
  return undefined;
}

export function validateLogin(values: { email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  const email = emailError(values.email);
  if (email) errors.email = email;
  if (!values.password) errors.password = "Введите пароль";
  return errors;
}

export function validateRegister(values: { name: string; email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Введите имя";
  else if (name.length > 100) errors.name = "Имя — до 100 символов";
  const email = emailError(values.email);
  if (email) errors.email = email;
  if (values.password.length < 8) errors.password = "Пароль — от 8 символов";
  else if (new TextEncoder().encode(values.password).length > 72) {
    errors.password = "Пароль слишком длинный: до 72 байт (примерно 36 русских букв)";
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
