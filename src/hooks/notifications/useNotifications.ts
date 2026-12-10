"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useSearchData, type SearchData } from "@/hooks/search/useSearchData";

/**
 * Уведомления ученика. Отдельного API уведомлений у backend нет, поэтому события строятся из
 * настоящих данных: полученные достижения (earnedAt), сданные проекты (completedAt), открывшиеся
 * проекты и следующий урок курса (время — когда событие впервые увидели на этом устройстве).
 * Прочитанное, скрытое и настройки типов хранятся в localStorage этого браузера.
 */
export type NotificationKind = "achievement" | "project" | "unlock" | "lesson";
export const NOTIFICATION_KINDS: NotificationKind[] = ["achievement", "project", "unlock", "lesson"];
export type AppNotification = { id: string; kind: NotificationKind; name: string; href: string; at: string; read: boolean };

type Stored = { seen: Record<string, string>; read: string[]; hidden: string[]; off: NotificationKind[] };
const KEY = "codequest.notifications";
const EMPTY: Stored = { seen: {}, read: [], hidden: [], off: [] };
const listeners = new Set<() => void>();

function readRaw(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
function parse(raw: string): Stored {
  if (!raw) return EMPTY;
  try {
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Stored>) };
  } catch {
    return EMPTY;
  }
}
function write(next: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // приватный режим: состояние живёт до перезагрузки
  }
  listeners.forEach((l) => l());
}
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

type Raw = { id: string; kind: NotificationKind; name: string; href: string; at: string | null };

function collect({ course, projects, achievements }: SearchData): Raw[] {
  const out: Raw[] = [];
  for (const a of achievements) if (a.earned) out.push({ id: `ach:${a.code}`, kind: "achievement", name: a.title, href: "/achievements", at: a.earnedAt });
  for (const p of projects) {
    if (p.status === "completed") out.push({ id: `proj:${p.id}`, kind: "project", name: p.title, href: `/projects/${p.id}`, at: p.completedAt });
    else if (p.status !== "locked") out.push({ id: `open:${p.id}`, kind: "unlock", name: p.title, href: `/projects/${p.id}`, at: null });
  }
  const next = course?.modules.flatMap((m) => m.lessons).find((l) => l.status === "current");
  if (next) out.push({ id: `lesson:${next.id}`, kind: "lesson", name: next.title, href: `/lessons/${next.id}`, at: null });
  return out;
}

export function useNotifications(enabled: boolean) {
  const data = useSearchData(enabled);
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const stored = useMemo(() => parse(raw), [raw]);
  const events = useMemo(() => (data.status === "ready" ? collect(data.data) : []), [data]);

  // впервые увиденные события получают время — запись в хранилище, не setState
  useEffect(() => {
    const fresh = events.filter((e) => !e.at && !stored.seen[e.id]);
    if (!fresh.length) return;
    const now = new Date().toISOString();
    const current = parse(readRaw());
    write({ ...current, seen: { ...current.seen, ...Object.fromEntries(fresh.map((e) => [e.id, now])) } });
  }, [events, stored.seen]);

  const all = useMemo<AppNotification[]>(
    () =>
      events
        .filter((e) => !stored.hidden.includes(e.id))
        .map((e) => ({ id: e.id, kind: e.kind, name: e.name, href: e.href, at: e.at ?? stored.seen[e.id] ?? new Date(0).toISOString(), read: stored.read.includes(e.id) }))
        .sort((a, b) => b.at.localeCompare(a.at)),
    [events, stored],
  );
  const items = all.filter((n) => !stored.off.includes(n.kind));

  const update = (fn: (s: Stored) => Stored) => write(fn(parse(readRaw())));
  const setRead = (ids: string[], read: boolean) =>
    update((s) => ({ ...s, read: read ? [...new Set([...s.read, ...ids])] : s.read.filter((id) => !ids.includes(id)) }));

  return {
    status: data.status,
    items,
    unread: items.filter((n) => !n.read).length,
    hiddenCount: stored.hidden.length,
    off: stored.off,
    markRead: (id: string) => setRead([id], true),
    toggleRead: (n: AppNotification) => setRead([n.id], !n.read),
    markAllRead: () => setRead(items.map((n) => n.id), true),
    remove: (id: string) => update((s) => ({ ...s, hidden: [...new Set([...s.hidden, id])] })),
    clearRead: () => update((s) => ({ ...s, hidden: [...new Set([...s.hidden, ...items.filter((n) => n.read).map((n) => n.id)])] })),
    restore: () => update((s) => ({ ...s, hidden: [] })),
    setKind: (kind: NotificationKind, on: boolean) => update((s) => ({ ...s, off: on ? s.off.filter((k) => k !== kind) : [...new Set([...s.off, kind])] })),
  };
}
