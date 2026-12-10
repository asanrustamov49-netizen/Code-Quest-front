"use client";

import { useCallback, useState } from "react";

/**
 * Ключ с id пользователя: на общем компьютере следующий ученик не увидит чужое решение.
 * `draftId` — id задания (число) или `project-<id>` для мини-проекта.
 */
const key = (userId: string, draftId: number | string) => `codequest.draft.${userId}.${draftId}`;

function readDraft(userId: string, draftId: number | string): string | null {
  try {
    return window.localStorage.getItem(key(userId, draftId));
  } catch {
    return null;
  }
}

function writeDraft(userId: string, draftId: number | string, code: string, initialCode: string) {
  try {
    if (code === initialCode) window.localStorage.removeItem(key(userId, draftId));
    else window.localStorage.setItem(key(userId, draftId), code);
  } catch {
    // Хранилище недоступно (приватный режим, квота) — черновик живёт только до перезагрузки.
  }
}

/**
 * Код задания с черновиком в localStorage: перезагрузка страницы не стирает решение.
 * Черновик, равный начальному коду, не хранится; `reset` возвращает стартовый код (и он переживёт перезагрузку,
 * даже если начальный код другой — например, последняя сдача проекта).
 * `initialCode` — код, когда черновика нет (например, последняя сдача проекта); по умолчанию стартовый.
 */
export function useCodeDraft(userId: string, draftId: number | string, starterCode: string, initialCode = starterCode) {
  const [code, setCodeState] = useState(() => readDraft(userId, draftId) ?? initialCode);
  const [revision, setRevision] = useState(0);

  const setCode = useCallback(
    (next: string) => {
      setCodeState(next);
      writeDraft(userId, draftId, next, initialCode);
    },
    [userId, draftId, initialCode],
  );

  /** `revision` растёт при сбросе — редактор пересоздаётся со стартовым кодом. */
  const reset = useCallback(() => {
    setCode(starterCode);
    setRevision((n) => n + 1);
  }, [setCode, starterCode]);

  return { code, setCode, reset, revision, changed: code !== starterCode };
}
