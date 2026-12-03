import { Check } from "lucide-react";

/** Что ждёт после входа — по реальному содержимому курса (seed backend). Только на широких экранах. */
const MODULES = ["Переменные и типы", "Условия", "Циклы", "Функции и массивы"];

const POINTS = [
  "Короткие уроки и задания с автопроверкой",
  "Код запускается и проверяется тестами",
  "AI-наставник подсказывает, но не решает за вас",
];

export function AuthAside({ mode }: { mode: "login" | "register" }) {
  return (
    <div className="hidden flex-col gap-8 lg:flex">
      <div>
        <p className="font-mono text-sm text-violet">{mode === "login" ? "// с возвращением" : "// первый урок — через минуту"}</p>
        <p className="mt-3 max-w-md text-3xl leading-tight font-semibold text-ink">Курс «JavaScript с нуля»: 4 модуля, 12 уроков, 3 мини-проекта</p>
      </div>

      <ol className="relative flex max-w-sm flex-col gap-3 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-line-strong">
        {MODULES.map((title, index) => (
          <li key={title} className="relative flex items-center gap-3">
            <span
              aria-hidden
              className="absolute -left-6 grid size-4 place-items-center rounded-[5px] border-2 border-primary bg-surface"
            />
            <span className="font-mono text-xs text-ink-3">модуль {index + 1}</span>
            <span className="font-medium text-ink">{title}</span>
          </li>
        ))}
      </ol>

      <ul className="flex max-w-md flex-col gap-2.5">
        {POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-ink-2">
            <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
