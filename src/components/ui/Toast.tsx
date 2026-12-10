"use client";

import { Award, CircleAlert, X, Zap } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";
import { CheckMark } from "./CheckMark";

/**
 * Всплывающие уведомления: +XP за решение, новое достижение, урок завершён, ошибка.
 * Провайдер подключён в корневом layout; показать — `useToast().show({...})`.
 */

export type ToastKind = "xp" | "achievement" | "success" | "error";

export type ToastInput = { kind: ToastKind; title: string; description?: string };

type ToastItem = ToastInput & { id: number };

const ToastContext = createContext<{ show: (toast: ToastInput) => void } | null>(null);

const DURATION_MS = 4500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((toast: ToastInput) => {
    const id = nextId.current++;
    setItems((list) => [...list.slice(-2), { ...toast, id }]);
  }, []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end"
      >
        {items.map((item) => (
          <ToastView key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast: нет ToastProvider выше по дереву");
  return context;
}

const KIND_STYLE: Record<ToastKind, { icon: ReactNode; iconBox: string }> = {
  xp: { icon: <Zap className="size-5" />, iconBox: "tile-violet" },
  achievement: { icon: <Award className="size-5 animate-pop" />, iconBox: "bg-violet-soft text-violet" },
  success: { icon: <CheckMark className="size-5" />, iconBox: "bg-success text-on-primary" },
  error: { icon: <CircleAlert className="size-5" />, iconBox: "bg-danger-soft text-danger" },
};

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const { t } = useI18n();
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(item.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [item.id, onDismiss]);

  const style = KIND_STYLE[item.kind];
  return (
    <div
      role={item.kind === "error" ? "alert" : "status"}
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border bg-surface p-3 pr-2 animate-toast-in",
        item.kind === "achievement" ? "border-violet shadow-raise" : "border-line shadow-raise",
      )}
    >
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-control", style.iconBox)} aria-hidden>
        {style.icon}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="font-medium text-ink">{item.title}</p>
        {item.description && <p className="mt-0.5 text-sm text-ink-2">{item.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label={t.shell.closeToast}
        className="grid size-7 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-ink"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
