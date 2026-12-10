/** Поиск без библиотек: нормализация, синонимы и транслит для частых слов, подсчёт совпадений. */

/** Как пишут слово кириллицей / сокращённо → каноническое написание, которое встречается в данных. */
const ALIASES: Record<string, string[]> = {
  javascript: ["javascript", "жаваскрипт", "джаваскрипт", "яваскрипт", "джава скрипт", "жава скрипт", "js", "жс", "джс"],
  console: ["консоль", "console", "log"],
  function: ["функция", "функции", "функц", "function", "функция"],
  loop: ["цикл", "for", "while", "loop", "цикл"],
  array: ["массив", "array", "массив"],
  variable: ["переменн", "variable", "let", "const", "өзгөрмө"],
  string: ["строк", "string", "сап"],
  condition: ["услови", "if", "else", "condition", "шарт"],
  object: ["объект", "object"],
};

export function normalize(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
}

/** Слова запроса + канонические формы для слов, похожих на известные синонимы. */
export function expandQuery(query: string): string[][] {
  return normalize(query)
    .split(" ")
    .filter(Boolean)
    .map((word) => {
      const variants = new Set([word]);
      for (const [canon, list] of Object.entries(ALIASES)) {
        if (list.some((a) => a.startsWith(word) || word.startsWith(a)) && word.length >= 2) {
          variants.add(canon);
          list.forEach((a) => a.length >= 3 && variants.add(a));
        }
      }
      return [...variants];
    });
}

/** Оценка: каждое слово запроса должно найтись (в любом из вариантов); совпадение в заголовке весит больше. 0 — не подходит. */
export function score(terms: string[][], title: string, text: string): number {
  const t = normalize(title);
  const all = `${t} ${normalize(text)}`;
  let total = 0;
  for (const variants of terms) {
    let best = 0;
    for (const v of variants) {
      if (t.startsWith(v)) best = Math.max(best, 4);
      else if (t.includes(v)) best = Math.max(best, 3);
      else if (all.includes(v)) best = Math.max(best, 1);
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}
