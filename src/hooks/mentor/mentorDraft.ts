/**
 * Готовый вопрос для кота-наставника. Кнопка «Спросить кота» кладёт его сюда и открывает /mentor;
 * страница наставника вставляет текст в поле ввода, но не отправляет — решает ученик.
 */
const KEY = "codequest.mentorDraft";

export function saveMentorDraft(text: string) {
  try {
    sessionStorage.setItem(KEY, text);
  } catch {
    // приватный режим: откроется пустое поле
  }
}

/** Забрать черновик один раз (после чтения он удаляется). */
export function takeMentorDraft(): string | null {
  try {
    const text = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return text;
  } catch {
    return null;
  }
}
