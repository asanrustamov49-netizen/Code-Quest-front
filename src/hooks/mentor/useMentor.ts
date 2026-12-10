"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, unknownError } from "@/lib/api/client";
import { chat, explain, getHint } from "@/lib/api/mentor";
import type { ChatTurn, HintLevel, MentorSource } from "@/types/mentor";
import { useI18n } from "@/hooks/i18n/useI18n";

/**
 * `hint` — подсказка, `error` — разбор ошибки последней попытки, `code` — объяснение своего кода по шагам,
 * `theory` — тема урока простыми словами.
 */
export type MentorAction = "hint" | "error" | "code" | "theory";

export type MentorAsk = { action: MentorAction; code?: string; error?: string };

export type MentorAnswer = {
  id: number;
  action: MentorAction;
  text: string;
  source: MentorSource;
  level: HintLevel | null;
  disclaimer: string;
};

export type MentorThread = {
  answers: MentorAnswer[];
  pending: MentorAction | null;
  /** Ошибка последнего запроса и действие, на котором она случилась. */
  failed: { action: MentorAction; error: ApiError } | null;
};

export const EMPTY_THREAD: MentorThread = { answers: [], pending: null, failed: null };

/** Ключ ветки вопросов по теории: id заданий начинаются с 1. */
export const THEORY_THREAD = 0;

type Prompts = { promptTheory: string; promptTheoryAgain: string; promptError: string };
/** История чата: до 10 реплик, каждая до 4 000 символов. */
const HISTORY_MAX = 10;
const TURN_MAX = 4_000;

/** Лимиты полей из backend docs/API.md: длиннее — `400 VALIDATION_ERROR`. */
const CODE_MAX = 20_000;
const ERROR_MAX = 2_000;
const MESSAGE_MAX = 2_000;

function clip(value: string | undefined, max: number) {
  const text = value?.trim();
  return text ? text.slice(0, max) : undefined;
}

/**
 * Запрос по действию. «Объясни ошибку» идёт в `/mentor/chat` с `exerciseId`: наставник видит задание,
 * ответ проверяется на готовое решение, уровень подсказок не растёт. «Объясни код» — `/mentor/explain`
 * только со своим кодом ученика (задания `code` / `fix_bug`).
 */
async function request(
  lessonId: number,
  exerciseId: number,
  ask: MentorAsk,
  previous: MentorAnswer[],
  prompts: Prompts,
): Promise<Omit<MentorAnswer, "id" | "action">> {
  if (ask.action === "theory") {
    const history: ChatTurn[] = previous.flatMap((a, i) => [
      { role: "user" as const, content: i === 0 ? prompts.promptTheory : prompts.promptTheoryAgain },
      { role: "assistant" as const, content: a.text.slice(0, TURN_MAX) },
    ]);
    const r = await chat({
      message: previous.length ? prompts.promptTheoryAgain : prompts.promptTheory,
      history: history.length ? history.slice(-HISTORY_MAX) : undefined,
      lessonId,
    });
    return { text: r.reply, source: r.source, level: null, disclaimer: r.disclaimer };
  }
  const code = clip(ask.code, CODE_MAX);
  if (ask.action === "hint") {
    const r = await getHint({ exerciseId, code, error: clip(ask.error, ERROR_MAX) });
    return { text: r.hint, source: r.source, level: r.level, disclaimer: r.disclaimer };
  }
  if (ask.action === "error") {
    const message = `${prompts.promptError}\n\n${ask.error ?? ""}`.slice(0, MESSAGE_MAX);
    const r = await chat({ message, exerciseId, code });
    return { text: r.reply, source: r.source, level: null, disclaimer: r.disclaimer };
  }
  const r = await explain({ lessonId, code });
  return { text: r.explanation, source: r.source, level: null, disclaimer: r.disclaimer };
}

/**
 * Ответы наставника по заданиям урока и по его теории (ветка `THEORY_THREAD`). Ответ кладётся в ветку своего задания, даже если ученик
 * уже открыл другое; по одному заданию одновременно идёт один запрос.
 */
export function useMentor(lessonId: number) {
  const prompts = useI18n().t.lesson.mentor;
  const [threads, setThreads] = useState<Record<number, MentorThread>>({});
  const inFlight = useRef(new Set<number>());
  const nextId = useRef(1);

  const threadsRef = useRef(threads);
  useEffect(() => {
    threadsRef.current = threads;
  }, [threads]);

  const update = useCallback((exerciseId: number, change: (thread: MentorThread) => MentorThread) => {
    setThreads((all) => ({ ...all, [exerciseId]: change(all[exerciseId] ?? EMPTY_THREAD) }));
  }, []);

  const ask = useCallback(
    async (exerciseId: number, input: MentorAsk) => {
      if (inFlight.current.has(exerciseId)) return;
      inFlight.current.add(exerciseId);
      update(exerciseId, (t) => ({ ...t, pending: input.action, failed: null }));
      try {
        const answer = await request(lessonId, exerciseId, input, threadsRef.current[exerciseId]?.answers ?? [], prompts);
        const id = nextId.current++;
        update(exerciseId, (t) => ({ answers: [...t.answers, { ...answer, id, action: input.action }], pending: null, failed: null }));
      } catch (caught) {
        const error = caught instanceof ApiError ? caught : unknownError();
        update(exerciseId, (t) => ({ ...t, pending: null, failed: { action: input.action, error } }));
      } finally {
        inFlight.current.delete(exerciseId);
      }
    },
    [lessonId, prompts, update],
  );

  return { threads, ask };
}
