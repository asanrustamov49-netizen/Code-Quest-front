/** Сообщения об ошибках запросов — отдельно: их читает lib/api/client.ts без всего словаря. */
import type ru from "../ru/errors";

const errors = {
  network: "Сервер менен байланыш жок. Интернетти текшерип, кайра аракет кылыңыз.",
  server: "Серверде ката кетти. Кайра аракет кылыңыз.",
  invalidResponse: "Сервер күтүлбөгөн жооп жиберди.",
  unknown: "Бир нерсе туура эмес болду. Кайра аракет кылыңыз.",
} satisfies typeof ru;

export default errors;
