"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { deleteProfileImage, uploadProfileImage, type ProfileImageKind } from "@/lib/api/profile";

export type { ProfileImageKind };
export type ImageActionStatus = "idle" | "loading" | "success" | "error";

const SIZE = { photo: { w: 320, h: 320 }, cover: { w: 1600, h: 480 } } as const;
const MAX_FILE = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Обрезает картинку по центру до нужных пропорций и сжимает в JPEG (backend принимает до 1 МБ). */
async function compress(file: File, kind: ProfileImageKind): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const { w, h } = SIZE[kind];
  const scale = Math.max(w / bitmap.width, h / bitmap.height);
  const sw = w / scale;
  const sh = h / scale;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("toBlob");
  return blob;
}

type State = { status: ImageActionStatus; error: string | null };
const IDLE: State = { status: "idle", error: null };

/**
 * Загрузка и удаление своего фото и обложки на сервер.
 * `onChange` получает новый адрес картинки (или null) — страница обновляет профиль.
 * `error` — сообщение backend; null при ошибке выбора файла (страница показывает своё).
 */
export function useProfileImages(onChange: (kind: ProfileImageKind, url: string | null) => void) {
  const [state, setState] = useState<Record<ProfileImageKind, State>>({ photo: IDLE, cover: IDLE });
  const mark = (kind: ProfileImageKind, next: State) => setState((prev) => ({ ...prev, [kind]: next }));
  const fail = (kind: ProfileImageKind, error: unknown) =>
    mark(kind, { status: "error", error: error instanceof ApiError ? error.message : null });

  const upload = async (kind: ProfileImageKind, file: File) => {
    if (!TYPES.includes(file.type) || file.size > MAX_FILE) return fail(kind, null);
    mark(kind, { status: "loading", error: null });
    try {
      const url = await uploadProfileImage(kind, await compress(file, kind));
      onChange(kind, url);
      mark(kind, { status: "success", error: null });
    } catch (error) {
      fail(kind, error);
    }
  };

  const remove = async (kind: ProfileImageKind) => {
    mark(kind, { status: "loading", error: null });
    try {
      await deleteProfileImage(kind);
      onChange(kind, null);
      mark(kind, IDLE);
    } catch (error) {
      fail(kind, error);
    }
  };

  return { state, upload, remove };
}
