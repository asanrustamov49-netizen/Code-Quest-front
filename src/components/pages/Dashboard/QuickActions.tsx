import { FolderKanban, Map as MapIcon, Swords, Target, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { Project } from "@/types/project";
import { plural } from "@/utils/format";

type Props = { projects: Project[]; courseId: number | null; lessonsLeft: number | null; onEditGoal: () => void };

function Tile({ icon: Icon, title, note }: { icon: LucideIcon; title: string; note: string }) {
  return (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-sunken text-ink-2" aria-hidden>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block font-medium text-ink">{title}</span>
        <span className="block text-sm text-ink-3">{note}</span>
      </span>
    </>
  );
}

export function QuickActions({ projects, courseId, lessonsLeft, onEditGoal }: Props) {
  const open = projects.filter((p) => p.status !== "locked").length;
  const done = projects.filter((p) => p.status === "completed").length;
  const soon = [
    {
      icon: FolderKanban,
      title: "Мини-проекты",
      note: projects.length === 0 ? "Проектов пока нет" : `Открыто ${open} из ${projects.length}, сдано ${done}`,
    },
    { icon: Swords, title: "Code Arena", note: "Задачи без подсказок" },
  ];

  return (
    <Card variant="raised">
      <h3 className="font-semibold text-ink">Быстрые действия</h3>
      <ul className="mt-3 flex flex-col gap-1.5">
        <li>
          <button
            type="button"
            onClick={onEditGoal}
            className="flex w-full items-center gap-3 rounded-control border border-line p-2.5 transition-[border-color,transform] hover:-translate-y-px hover:border-primary active:translate-y-0"
          >
            <Tile icon={Target} title="Изменить дневную цель" note="Сколько XP набирать в день" />
          </button>
        </li>
        {courseId !== null && (
          <li>
            <Link
              href={`/courses/${courseId}`}
              className="flex w-full items-center gap-3 rounded-control border border-line p-2.5 transition-[border-color,transform] hover:-translate-y-px hover:border-primary active:translate-y-0"
            >
              <Tile
                icon={MapIcon}
                title="Карта курса"
                note={lessonsLeft === 0 ? "Все уроки пройдены" : `Осталось ${lessonsLeft} ${plural(lessonsLeft ?? 0, ["урок", "урока", "уроков"])}`}
              />
            </Link>
          </li>
        )}
        {soon.map((item) => (
          <li key={item.title} className="flex items-center gap-3 rounded-control border border-dashed border-line p-2.5">
            <Tile {...item} />
            <span className="ml-auto shrink-0 rounded bg-sunken px-1.5 text-[11px] text-ink-3">скоро</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
