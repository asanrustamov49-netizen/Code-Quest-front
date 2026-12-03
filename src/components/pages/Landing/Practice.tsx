import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";

/** Типы заданий курса (ТЗ и seed backend) и пример результата проверки кода. */
const TYPES = [
  { title: "Выбор ответа", text: "Один верный вариант из нескольких." },
  { title: "Заполни пропуск", text: "Допишите недостающую часть кода." },
  { title: "Что выведет код", text: "Прочитайте программу и предскажите вывод." },
  { title: "Вопрос на понимание", text: "Проверка идеи, а не синтаксиса." },
  { title: "Напиши код", text: "Своя функция, проверка тестами." },
  { title: "Исправь ошибку", text: "Найдите баг в готовой программе." },
];

const TESTS = [
  { call: "sum(2, 3)", expected: "5", actual: "5", passed: true },
  { call: "sum(-1, 1)", expected: "0", actual: "0", passed: true },
  { call: "sum(0.1, 0.2)", expected: "0.3", actual: "0.30000000000000004", passed: false },
];

export function Practice() {
  return (
    <section aria-labelledby="practice-title" id="practice" className="scroll-mt-20 border-t border-line bg-paper-grid">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div>
          <SectionHeading id="practice-title" note="практика" title="В каждом уроке — задания шести типов">
            Теория занимает пару минут, дальше — практика. Код запускается в изолированной среде и проверяется тестами.
          </SectionHeading>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {TYPES.map((type) => (
              <li key={type.title} className="rounded-control border border-line bg-surface px-4 py-3">
                <p className="font-medium text-ink">{type.title}</p>
                <p className="mt-0.5 text-sm text-ink-2">{type.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <Card variant="raised" padding="none" className="overflow-hidden lg:mt-10">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 text-sm">
            <span className="font-medium text-ink">Пример проверки кода</span>
            <span className="text-ink-3">2 из 3 тестов</span>
          </div>
          <pre className="overflow-x-auto bg-sunken px-5 py-4 font-mono text-[14px] leading-6 text-ink">
            <code>{"function sum(a, b) {\n  return a + b;\n}"}</code>
          </pre>
          <ul className="divide-y divide-line">
            {TESTS.map((test) => (
              <li key={test.call} className="flex items-start gap-3 px-5 py-3">
                <span
                  aria-hidden
                  className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md ${test.passed ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}
                >
                  {test.passed ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                </span>
                <div className="min-w-0 font-mono text-[13px] leading-5">
                  <p className="text-ink">
                    {test.call} <span className="sr-only">{test.passed ? "— пройден" : "— не пройден"}</span>
                  </p>
                  <p className="break-all text-ink-3">
                    ожидалось {test.expected}
                    {!test.passed && <span className="text-danger"> · получено {test.actual}</span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
