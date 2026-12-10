import type {
  ChatRequest,
  ChatResult,
  ExplainRequest,
  ExplainResult,
  HintRequest,
  HintResult,
  MentorChat,
  MentorChatDetail,
  MentorChatPatch,
  MentorChatReply,
  MentorMessage,
} from "@/types/mentor";
import { apiRequest } from "./client";

export function getHint(body: HintRequest): Promise<HintResult> {
  return apiRequest<HintResult>("/mentor/hint", { method: "POST", body });
}

export function explain(body: ExplainRequest): Promise<ExplainResult> {
  return apiRequest<ExplainResult>("/mentor/explain", { method: "POST", body });
}

export function chat(body: ChatRequest): Promise<ChatResult> {
  return apiRequest<ChatResult>("/mentor/chat", { method: "POST", body });
}

/* Сохранённые чаты: /mentor/chats */

export function listChats(): Promise<MentorChat[]> {
  return apiRequest<MentorChat[]>("/mentor/chats");
}

export function getChat(id: string): Promise<MentorChatDetail> {
  return apiRequest<MentorChatDetail>(`/mentor/chats/${encodeURIComponent(id)}`);
}

export function createChat(message: string): Promise<MentorChatReply> {
  return apiRequest<MentorChatReply>("/mentor/chats", { method: "POST", body: { message } });
}

export function sendChatMessage(id: string, message: string): Promise<MentorChatReply> {
  return apiRequest<MentorChatReply>(`/mentor/chats/${encodeURIComponent(id)}/messages`, { method: "POST", body: { message } });
}

export function updateChat(id: string, patch: MentorChatPatch): Promise<MentorChat> {
  return apiRequest<MentorChat>(`/mentor/chats/${encodeURIComponent(id)}`, { method: "PATCH", body: patch });
}

/** Закрепить или открепить сообщение в чате. */
export function pinChatMessage(chatId: string, messageId: number, pinned: boolean): Promise<MentorMessage> {
  return apiRequest<MentorMessage>(`/mentor/chats/${encodeURIComponent(chatId)}/messages/${messageId}`, { method: "PATCH", body: { pinned } });
}

export function deleteChat(id: string): Promise<{ id: string; deleted: true }> {
  return apiRequest<{ id: string; deleted: true }>(`/mentor/chats/${encodeURIComponent(id)}`, { method: "DELETE" });
}
