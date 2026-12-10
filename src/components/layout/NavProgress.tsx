"use client";

import { LoaderCircle } from "lucide-react";
import { useLinkStatus } from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/utils/cn";

/* Сколько ссылок сейчас ждут перехода: спиннеры в меню сообщают, полоса сверху слушает. */
let pendingCount = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const isPending = () => pendingCount > 0;

/**
 * Спиннер внутри ссылки меню, пока Next.js загружает страницу (useLinkStatus).
 * Место под него всегда занято — текст не прыгает. Должен стоять внутри <Link>.
 */
export function NavPendingSpinner({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  useEffect(() => {
    if (!pending) return;
    pendingCount += 1;
    notify();
    return () => {
      pendingCount -= 1;
      notify();
    };
  }, [pending]);
  return (
    <LoaderCircle
      aria-hidden
      className={cn("size-4 shrink-0 animate-spin text-primary transition-opacity duration-150", pending ? "opacity-100" : "opacity-0", className)}
    />
  );
}

/** Тонкая полоса загрузки у верхнего края, как на больших сайтах: растёт, пока идёт переход, и тает в конце. */
export function TopProgressBar() {
  const pending = useSyncExternalStore(subscribe, isPending, () => false);
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [prev, setPrev] = useState(pending);
  if (pending !== prev) {
    setPrev(pending);
    setPhase(pending ? "run" : phase === "run" ? "done" : phase);
  }
  useEffect(() => {
    if (phase !== "done") return;
    const timer = setTimeout(() => setPhase("idle"), 450);
    return () => clearTimeout(timer);
  }, [phase]);
  return <div aria-hidden className={cn("nav-progress", phase === "run" && "is-run", phase === "done" && "is-done")} />;
}
