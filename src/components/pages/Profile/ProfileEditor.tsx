"use client";

import { Check, CircleAlert, UserRoundPen, X } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Avatar, CHARACTERS, avatarId, characterAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CATS } from "@/components/ui/CatAvatar";
import { Input } from "@/components/ui/Input";
import { useUpdateMe } from "@/hooks/auth/useUpdateMe";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { Me } from "@/types/auth";
import { cn } from "@/utils/cn";

type Props = { name: string; avatar: string | null; onUpdated: (me: Me) => void };

/**
 * Кнопка «Настроить профиль» и окно: ник (с готовыми вариантами) и аватар из коллекции.
 * Изменения сохраняются одним PATCH /auth/me по кнопке «Сохранить».
 */
export function ProfileEditor({ name, avatar, onUpdated }: Props) {
  const { t } = useI18n();
  const e = t.profile.editor;
  const dialog = useRef<HTMLDialogElement>(null);
  const [draftName, setDraftName] = useState(name);
  const [draftAvatar, setDraftAvatar] = useState<string | null>(avatar);
  const { updateMe, status, error, reset } = useUpdateMe();

  const trimmed = draftName.trim();
  const changed = trimmed !== name || draftAvatar !== avatar;
  const selected = avatarId(draftAvatar);

  const open = () => {
    setDraftName(name);
    setDraftAvatar(avatar);
    reset();
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed || !changed || status === "loading") return;
    const me = await updateMe({
      ...(trimmed !== name ? { name: trimmed } : {}),
      ...(draftAvatar !== avatar ? { avatar: draftAvatar } : {}),
    });
    if (me) {
      onUpdated(me);
      setTimeout(close, 600);
    }
  };

  const edit = () => {
    if (status !== "idle" && status !== "loading") reset();
  };

  const tile = (id: string | null, label: string) => {
    const value = id === null ? null : characterAvatar(id);
    const active = id === selected || (id === null && draftAvatar === null);
    return (
      <button
        key={id ?? "letter"}
        type="button"
        aria-pressed={active}
        onClick={() => {
          setDraftAvatar(value);
          edit();
        }}
        className={cn(
          "group relative flex flex-col items-center gap-2 rounded-card border p-3 text-xs max-sm:px-1.5 max-sm:py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          active ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-2 hover:border-line-strong hover:bg-sunken hover:text-ink",
        )}
      >
        <Avatar name={trimmed || name} avatar={value} size="lg" className="transition-transform duration-200 group-active:scale-95 max-sm:size-16" />
        <span className="line-clamp-2 min-h-8 text-center leading-4">{label}</span>
        {active && (
          <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-on-primary" aria-hidden>
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      <Button size="sm" icon={<UserRoundPen className="size-4" />} onClick={open}>
        {e.open}
      </Button>

      <dialog
        ref={dialog}
        aria-labelledby="profile-editor-title"
        onClick={(ev) => ev.target === ev.currentTarget && close()}
        className="search-dialog m-auto max-h-[min(760px,calc(100dvh-24px))] w-[min(760px,calc(100vw-24px))] max-w-none overflow-hidden rounded-panel border border-line bg-surface p-0 text-ink shadow-[0_24px_60px_-16px_rgb(15_23_60/0.45)] backdrop:bg-scrim open:flex open:flex-col"
      >
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-start gap-4 border-b border-line px-5 py-5 sm:px-6">
            <Avatar name={trimmed || name} avatar={draftAvatar} size="lg" className="max-sm:size-14" />
            <div className="min-w-0 flex-1 self-center">
              <h2 id="profile-editor-title" className="text-lg font-semibold text-ink">
                {e.title}
              </h2>
              <p className="text-sm text-ink-3">{e.lead}</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={e.close}
              className="grid size-8 shrink-0 place-items-center rounded-control text-ink-3 hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <X className="size-[18px]" aria-hidden />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <Input
              label={e.nickname}
              value={draftName}
              maxLength={100}
              autoComplete="nickname"
              error={trimmed === "" ? t.profile.nameRequired : undefined}
              onChange={(ev) => {
                setDraftName(ev.target.value);
                edit();
              }}
            />
            <p className="mt-3 text-sm text-ink-3">{e.nicknameHint}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {e.ideas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  aria-pressed={trimmed === idea}
                  onClick={() => {
                    setDraftName(idea);
                    edit();
                  }}
                  className={cn(
                    "h-8 rounded-full border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    trimmed === idea ? "border-primary bg-primary-soft text-primary" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                  )}
                >
                  {idea}
                </button>
              ))}
            </div>

            <h3 className="mt-7 text-sm font-medium text-ink">{e.avatar}</h3>
            <Group title={e.groups.cats}>{CATS.map((c) => tile(c.id, t.characters[c.id]))}</Group>
            <Group title={e.groups.icons}>{CHARACTERS.map((c) => tile(c.id, t.characters[c.id]))}</Group>
            <Group title={e.groups.letter}>{tile(null, t.characters.initial)}</Group>
            <p className="mt-4 text-xs text-ink-3">{e.photoNote}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4 sm:px-6">
            {status === "error" && error && (
              <p role="alert" className="mr-auto flex items-start gap-1.5 text-sm text-danger">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                {error.message}
              </p>
            )}
            <Button type="button" variant="secondary" onClick={close}>
              {e.cancel}
            </Button>
            <Button type="submit" disabled={!trimmed || (!changed && status !== "success")} state={status}>
              {status === "loading" ? t.actions.saving : status === "success" ? t.actions.saved : t.actions.save}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-3">
      <p className="text-xs text-ink-3">{title}</p>
      <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] max-sm:grid-cols-3 gap-2">{children}</div>
    </section>
  );
}
