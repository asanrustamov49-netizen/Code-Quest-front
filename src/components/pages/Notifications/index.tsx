"use client";

import { CheckCheck, Eye, EyeOff, Filter, RotateCcw, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { NotificationIcon } from "@/components/layout/NotificationItem";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CatMascot } from "@/components/ui/CatMascot";
import Link from "@/components/ui/Link";
import { PageIntro } from "@/components/ui/PageIntro";
import { Select } from "@/components/ui/Select";
import { useHasToken } from "@/hooks/auth/useHasToken";
import { useLogout } from "@/hooks/auth/useLogout";
import { useSession } from "@/hooks/auth/useSession";
import { useI18n } from "@/hooks/i18n/useI18n";
import { NOTIFICATION_KINDS, useNotifications, type NotificationKind } from "@/hooks/notifications/useNotifications";
import { useProjects } from "@/hooks/projects/useProjects";
import { cn } from "@/utils/cn";
import { formatRelative } from "@/utils/format";

type Tab = "all" | "unread";

/** Управление уведомлениями: вкладки, фильтр по типу, прочитано / убрать, настройки типов. */
export default function Notifications() {
  const { t, locale } = useI18n();
  const n = t.notif;
  const p = n.page;
  const session = useSession();
  const logout = useLogout();
  const projects = useProjects(useHasToken() === true);
  const me = session.status === "ready" ? session.me : null;
  const notes = useNotifications(true);
  const [tab, setTab] = useState<Tab>("all");
  const [kind, setKind] = useState<NotificationKind | "any">("any");

  const list = notes.items.filter((x) => (tab === "all" || !x.read) && (kind === "any" || x.kind === kind));
  const readCount = notes.items.filter((x) => x.read).length;

  return (
    <AppShell
      title={t.meta.pages.notifications}
      user={me && { name: me.user.name, email: me.user.email, avatar: me.profile.avatar, photo: me.profile.photoUrl, role: me.user.role }}
      stats={me?.stats ?? null}
      courseId={projects.status === "ready" ? projects.data.courseId : null}
      onLogout={me ? logout : undefined}
      width="wide"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-4">
          <PageIntro>{p.intro}</PageIntro>

          <Card variant="raised" padding="none" className="overflow-visible">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
              <div role="tablist" aria-label={t.meta.pages.notifications} className="flex gap-1 rounded-control bg-sunken p-1">
                {(["all", "unread"] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={tab === key}
                    onClick={() => setTab(key)}
                    className={cn(
                      "flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      tab === key ? "bg-surface font-medium text-ink shadow-sm" : "text-ink-3 hover:text-ink",
                    )}
                  >
                    {n.tabs[key]}
                    {key === "unread" && notes.unread > 0 && <span className="rounded-full bg-primary-soft px-1.5 text-xs font-semibold text-primary tabular-nums">{notes.unread}</span>}
                  </button>
                ))}
              </div>
              <Select
                className="w-48"
                label={p.filterLabel}
                icon={<Filter />}
                value={kind}
                onChange={setKind}
                options={[{ value: "any", label: p.allKinds }, ...NOTIFICATION_KINDS.map((k) => ({ value: k, label: n.kinds[k] }))]}
              />
              <div className="ml-auto flex flex-wrap gap-1">
                <Button variant="ghost" size="sm" icon={<CheckCheck className="size-4" />} onClick={notes.markAllRead} disabled={notes.unread === 0}>
                  {n.markAll}
                </Button>
                <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" />} onClick={notes.clearRead} disabled={readCount === 0}>
                  {p.clearRead}
                </Button>
              </div>
            </div>

            <div aria-live="polite">
              {notes.status === "loading" || notes.status === "idle" ? (
                <ul aria-busy className="divide-y divide-line">
                  {[0, 1, 2].map((i) => (
                    <li key={i} className="flex items-center gap-3 px-4 py-4">
                      <span className="size-9 animate-pulse rounded-full bg-sunken" />
                      <span className="h-4 flex-1 animate-pulse rounded bg-sunken" />
                    </li>
                  ))}
                  <li className="sr-only">{n.loading}</li>
                </ul>
              ) : notes.status === "error" ? (
                <p role="alert" className="px-4 py-10 text-center text-sm text-danger">{n.error}</p>
              ) : list.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-12 text-center">
                  <CatMascot mood="sleep" size={72} />
                  <p className="mt-3 max-w-sm text-sm text-pretty text-ink-3">{tab === "unread" && notes.items.length ? n.emptyUnread : n.empty}</p>
                </div>
              ) : (
                <>
                  <p className="sr-only">{p.count(list.length)}</p>
                  <ul className="divide-y divide-line">
                    {list.map((item) => (
                      <li key={item.id} className={cn("group flex items-start gap-3 px-3 py-3.5 transition-colors sm:px-4", !item.read && "bg-primary-soft/40")}>
                        <NotificationIcon kind={item.kind} unread={!item.read} />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={item.href}
                            onClick={() => notes.markRead(item.id)}
                            className={cn("rounded-sm text-[15px] text-pretty hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus", item.read ? "text-ink-2" : "font-medium text-ink")}
                          >
                            {n.title[item.kind](item.name)}
                          </Link>
                          <p className="mt-0.5 text-xs text-ink-3">
                            {n.kinds[item.kind]} · {formatRelative(locale, item.at, t.time.justNow)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-0.5">
                          <IconButton label={item.read ? p.markUnread : p.markRead} onClick={() => notes.toggleRead(item)}>
                            {item.read ? <EyeOff /> : <Eye />}
                          </IconButton>
                          <IconButton label={p.remove} onClick={() => notes.remove(item.id)}>
                            <X />
                          </IconButton>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            {notes.hiddenCount > 0 && (
              <div className="border-t border-line px-3 py-2 sm:px-4">
                <Button variant="ghost" size="sm" icon={<RotateCcw className="size-4" />} onClick={notes.restore}>
                  {p.restore(notes.hiddenCount)}
                </Button>
              </div>
            )}
          </Card>
        </div>

        <aside>
          <Card variant="raised" padding="lg">
            <h2 className="font-semibold text-ink">{p.settingsTitle}</h2>
            <ul className="mt-3 flex flex-col gap-3">
              {NOTIFICATION_KINDS.map((k) => {
                const on = !notes.off.includes(k);
                return (
                  <li key={k} className="flex items-center gap-3">
                    <NotificationIcon kind={k} unread={false} />
                    <div className="min-w-0 flex-1">
                      <p id={`nk-${k}`} className="text-sm font-medium text-ink">{n.kinds[k]}</p>
                      <p className="text-xs text-ink-3">{n.kindHints[k]}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-labelledby={`nk-${k}`}
                      onClick={() => notes.setKind(k, !on)}
                      className={cn(
                        "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                        on ? "bg-[image:var(--g-brand)]" : "bg-line-strong",
                      )}
                    >
                      <span className={cn("absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform duration-200", on && "translate-x-4")} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-ink-3">{p.settingsHint}</p>
          </Card>
        </aside>
      </div>
    </AppShell>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-control text-ink-3 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&>svg]:size-4"
    >
      {children}
    </button>
  );
}
