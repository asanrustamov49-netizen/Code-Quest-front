import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";

/** AI-наставник: как он работает по контракту backend (подсказки по уровням, без готовых решений). */
const POINTS = [
  { title: "Подсказки по шагам", text: "Первая — наводящий вопрос, следующие — конкретнее. Решение остаётся за вами." },
  { title: "Видит ваш код и ошибку", text: "Объясняет, что значит сообщение об ошибке и где искать причину." },
  { title: "Отвечает всегда", text: "Если AI недоступен, приходит заранее написанная подсказка к заданию." },
];

export function Mentor() {
  return (
    <section aria-labelledby="mentor-title" id="mentor" className="scroll-mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
        <Card padding="none" className="order-2 overflow-hidden lg:order-1">
          <div className="flex items-center gap-2 border-b border-line px-5 py-3 text-sm font-medium text-ink">
            <span className="grid size-7 place-items-center rounded-md bg-violet-soft text-violet" aria-hidden>
              <Sparkles className="size-4" />
            </span>
            AI-наставник · пример диалога
          </div>
          <div className="flex flex-col gap-3 bg-paper-grid p-5">
            <p className="max-w-[85%] self-end rounded-card rounded-br-md bg-primary px-4 py-2.5 text-[15px] text-on-primary">
              Почему тест не проходит? Функция ничего не возвращает.
            </p>
            <p className="max-w-[90%] rounded-card rounded-bl-md border border-line bg-surface px-4 py-2.5 text-[15px] text-ink">
              Посмотрите на последнюю строку функции: вы выводите результат через <code className="font-mono text-violet">console.log</code>. Что нужно
              написать, чтобы функция <em>вернула</em> значение тому, кто её вызвал?
            </p>
          </div>
          <p className="border-t border-line px-5 py-2.5 text-xs text-ink-3">Ответ AI может содержать ошибки.</p>
        </Card>

        <div className="order-1 lg:order-2">
          <SectionHeading id="mentor-title" note="ai-наставник" title="Помогает понять, а не списать">
            Наставник есть в каждом уроке. В Code Arena его нет — там проверяете себя сами.
          </SectionHeading>
          <ul className="mt-8 flex flex-col gap-5">
            {POINTS.map((point) => (
              <li key={point.title} className="border-l-2 border-violet pl-4">
                <p className="font-medium text-ink">{point.title}</p>
                <p className="mt-1 text-ink-2">{point.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
