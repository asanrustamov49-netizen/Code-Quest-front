/** Сообщения об ошибках запросов — отдельно: их читает lib/api/client.ts без всего словаря. */
import type ru from "../ru/errors";

const errors = {
  network: "Can't reach the server. Check your connection and try again.",
  server: "The server returned an error. Please try again.",
  invalidResponse: "The server sent an unexpected response.",
  unknown: "Something went wrong. Please try again.",
} satisfies typeof ru;

export default errors;
