"use client";

import { Camera, Check, ImagePlus, Loader2, Trash2 } from "lucide-react";
import type { ChangeEvent, ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useProfileImages, type ImageActionStatus, type ProfileImageKind } from "@/hooks/profile/useProfileImages";
import { cn } from "@/utils/cn";

const PILL =
  "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full bg-black/55 px-3.5 text-sm font-medium text-white transition-colors hover:bg-black/70 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white has-disabled:cursor-wait has-disabled:opacity-80";

function StatusIcon({ status, idle }: { status: ImageActionStatus; idle: ReactNode }) {
  if (status === "loading") return <Loader2 className="size-4 animate-spin" aria-hidden />;
  if (status === "success") return <Check className="size-4" aria-hidden />;
  return <>{idle}</>;
}

type Props = {
  name: string;
  avatar?: string | null;
  photoUrl: string | null;
  coverUrl: string | null;
  onChange: (kind: ProfileImageKind, url: string | null) => void;
  children: ReactNode;
};

/** Шапка профиля: своя обложка и своё фото — выбираются файлом и сохраняются на сервере. */
export function ProfileBanner({ name, avatar, photoUrl, coverUrl, onChange, children }: Props) {
  const { t } = useI18n();
  const im = t.profile.images;
  const images = useProfileImages(onChange);
  const st = images.state;
  const onPick = (kind: ProfileImageKind) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void images.upload(kind, file);
  };
  const busy = (k: ProfileImageKind) => st[k].status === "loading";
  const failed = [st.cover, st.photo].find((x) => x.status === "error");
  const saved = st.cover.status === "success" || st.photo.status === "success";

  return (
    <header className="overflow-hidden rounded-card border border-line bg-surface shadow-raise">
      <div className="relative h-32 border-b border-line sm:h-40">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- своя картинка из браузера (data URL)
          <img src={coverUrl} alt="" className="size-full object-cover" />
        ) : (
          <div aria-hidden className="size-full bg-[image:var(--g-brand)] opacity-90" />
        )}
        <div className="absolute right-3 bottom-3 flex flex-wrap justify-end gap-2">
          <label className={PILL}>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy("cover")} onChange={onPick("cover")} />
            <StatusIcon status={st.cover.status} idle={<ImagePlus className="size-4" aria-hidden />} />
            {coverUrl ? im.coverChange : im.coverUpload}
          </label>
          {coverUrl && (
            <button type="button" className={PILL} disabled={busy("cover")} onClick={() => void images.remove("cover")} aria-label={im.coverRemove}>
              <Trash2 className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-5 gap-y-3 px-5 pb-5 sm:px-7">
        <div className="relative -mt-10 shrink-0">
          <span className="block rounded-full bg-surface p-1">
            <Avatar name={name} avatar={avatar} photo={photoUrl} size="lg" />
          </span>
          <label
            className="absolute right-0 bottom-0 grid size-8 cursor-pointer place-items-center rounded-full border-2 border-surface bg-primary text-white transition-colors hover:bg-primary-hover has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-disabled:cursor-wait"
            title={photoUrl ? im.photoChange : im.photoUpload}
          >
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label={photoUrl ? im.photoChange : im.photoUpload} disabled={busy("photo")} onChange={onPick("photo")} />
            <StatusIcon status={st.photo.status} idle={<Camera className="size-4" aria-hidden />} />
          </label>
        </div>
        {children}
        <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {photoUrl && (
            <button type="button" onClick={() => void images.remove("photo")} disabled={busy("photo")} className="text-ink-3 underline-offset-4 hover:text-danger hover:underline disabled:opacity-50">
              {im.photoRemove}
            </button>
          )}
          <p role="status" aria-live="polite" className={cn(failed ? "text-danger" : "text-success")}>
            {failed ? (failed.error ?? im.error) : saved ? im.saved : null}
          </p>
        </div>
      </div>
    </header>
  );
}
