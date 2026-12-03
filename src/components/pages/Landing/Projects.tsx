import { Award, FolderKanban, Swords } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "./SectionHeading";

/** Мини-проекты, Code Arena и награды — каталог из seed backend. */
const PROJECTS = [
  { title: "Quiz Game", text: "Логика викторины: проверка ответов, процент правильных и итоговое сообщение." },
  { title: "To-Do List", text: "Список дел: задача — объект { title, done }, функции возвращают новый массив, не меняя исходный." },
  { title: "Expense Tracker", text: "Учёт расходов: итоги и фильтр трат по категории." },
];

const ACHIEVEMENTS = ["Первый шаг", "Первый код", "Сам себе наставник", "Три дня подряд", "Модуль пройден", "Первый проект"];

export function Projects() {
  return (
    <section aria-labelledby="projects-title" id="projects" className="scroll-mt-20 border-t border-line bg-paper-grid">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading id="projects-title" note="проекты и награды" title="От уроков — к своим программам">
          Мини-проект открывается после модуля: вы собираете программу по этапам, а тесты проверяют результат.
        </SectionHeading>

        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <li key={project.title}>
              <Card variant="raised" className="h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-control bg-primary-soft text-primary" aria-hidden>
                    <FolderKanban className="size-5" />
                  </span>
                  <Badge tone="violet">+50 XP</Badge>
                </div>
                <p className="mt-4 text-lg font-semibold text-ink">{project.title}</p>
                <p className="mt-1.5 text-ink-2">{project.text}</p>
              </Card>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-control bg-sky-soft text-sky" aria-hidden>
              <Swords className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-ink">Code Arena</p>
              <p className="mt-1 text-ink-2">
                Задачи для самостоятельной практики — FizzBuzz, палиндромы и другие. Без подсказок AI, а после решения можно открыть разбор.
              </p>
            </div>
          </Card>
          <Card className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-control bg-violet-soft text-violet" aria-hidden>
              <Award className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-ink">XP, уровни и достижения</p>
              <p className="mt-1 text-ink-2">XP за решения и уроки, серия дней подряд, дневная цель и награды:</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {ACHIEVEMENTS.map((title) => (
                  <li key={title}>
                    <Badge>{title}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
