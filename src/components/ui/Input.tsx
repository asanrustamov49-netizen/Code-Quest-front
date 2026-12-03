import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/utils/cn";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
  /** Текст ошибки (обычно `error.message` или `fieldErrors()` из ApiError). */
  error?: string;
};

export function Input({ label, hint, error, id, className, ...rest }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-11 rounded-control border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-3 transition-colors",
          "focus:outline-none focus-visible:outline-none focus:border-primary focus:ring-3 focus:ring-primary-soft",
          "disabled:bg-sunken disabled:text-ink-3",
          error ? "border-danger" : "border-line-strong",
        )}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
