import { CircleAlert } from "lucide-react";

/** Ошибка всей формы (неверный пароль, нет связи, лимит попыток) — текст из ответа API. */
export function FormAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger">
      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
