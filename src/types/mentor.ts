/** AI-наставник (backend docs/API.md, «AI Mentor»). */

/** `ai` — ответ модели; `fallback` — офлайн-режим: заранее написанные подсказки и разбор частых ошибок. */
export type MentorSource = "ai" | "fallback";

export type HintLevel = 1 | 2 | 3;

export type HintRequest = { exerciseId: number; code?: string; error?: string };
export type HintResult = { hint: string; level: HintLevel; source: MentorSource; disclaimer: string };

export type ExplainRequest = { lessonId?: number; topic?: string; code?: string };
export type ExplainResult = { explanation: string; source: MentorSource; disclaimer: string };

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatRequest = { message: string; history?: ChatTurn[]; exerciseId?: number; lessonId?: number; code?: string };
export type ChatResult = { reply: string; source: MentorSource; disclaimer: string };

/** Сохранённый чат с наставником (backend docs/API.md, «Сохранённые чаты с наставником»). */
export type MentorChat = { id: string; title: string; pinned: boolean; archived: boolean; createdAt: string; updatedAt: string };
export type MentorMessage = { id: number; role: "user" | "assistant"; text: string; source: MentorSource | null; pinned: boolean; createdAt: string };
export type MentorChatReply = { chat: MentorChat; messages: MentorMessage[]; disclaimer: string };
export type MentorChatDetail = { chat: MentorChat; messages: MentorMessage[] };
export type MentorChatPatch = { title?: string; pinned?: boolean; archived?: boolean };
