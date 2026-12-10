"use client";

import { FolderKanban, Map as MapIcon, Swords, Target, type LucideIcon } from "lucide-react";
import Link from "@/components/ui/Link";
import { Card } from "@/components/ui/Card";
import type { Project } from "@/types/project";
import { useI18n } from "@/hooks/i18n/useI18n";

type Props = { projects: Project[]; courseId: number | null; lessonsLeft: number | null; onEditGoal: () => void };

function Tile({ icon: Icon, title, note }: { icon: LucideIcon; title: string; note: string }) {
  return (
    <>
      <Icon className="size-[18px] shrink-0 text-ink-3" aria-hidden />
      <span className="min-w-0 text-left">
        <span className="block font-medium text-ink">{title}</span>
        <span className="block text-sm text-ink-3">{note}</span>
      </span>
    </>
  );
}

export function QuickActions({ projects, courseId, lessonsLeft, onEditGoal }: Props) {
  const { t } = useI18n();
  const q = t.dashboard.quick;
  const open = projects.filter((p) => p.status !== "locked").length;
  const done = projects.filter((p) => p.status === "completed").length;
  const link =
    "-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-control px-2 py-2.5 transition-colors hover:bg-sunken";

  return (
    <Card variant="raised">
      <h3 className="font-semibold text-ink">{q.title}</h3>
      <ul className="mt-2 flex flex-col divide-y divide-line">
        <li>
          <button
            type="button"
            onClick={onEditGoal}
            className={link}
          >
            <Tile icon={Target} title={q.goal} note={q.goalNote} />
          </button>
        </li>
        {courseId !== null && (
          <li>
            <Link
              href={`/courses/${courseId}`}
              className={link}
            >
              <Tile
                icon={MapIcon}
                title={q.map}
                note={lessonsLeft === 0 ? q.allDone : q.lessonsLeft(lessonsLeft ?? 0)}
              />
            </Link>
          </li>
        )}
        <li>
          <Link href="/projects" className={link}>
            <Tile
              icon={FolderKanban}
              title={q.projects}
              note={projects.length === 0 ? q.noProjects : q.projectsNote(open, projects.length, done)}
            />
          </Link>
        </li>
        <li>
          <Link href="/arena" className={link}>
            <Tile icon={Swords} title="Code Arena" note={q.arenaNote} />
          </Link>
        </li>
      </ul>
    </Card>
  );
}
