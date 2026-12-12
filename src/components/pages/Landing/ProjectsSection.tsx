"use client";

import { Award, CircleHelp, Flag, Footprints, Flame, ListChecks, Swords, Terminal, Trophy, UserCheck, Wallet } from "lucide-react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { SectionHeading } from "./SectionHeading";

const PROJECT_ICONS = [CircleHelp, ListChecks, Wallet];
const AWARD_ICONS = [Footprints, Terminal, UserCheck, Flame, Flag, Trophy];

/** После уроков: мини-проекты, Code Arena и награды — что ждёт дальше. */
export function ProjectsSection() {
  const { t } = useI18n();
  const p = t.landing.projects;
  return (
    <section aria-labelledby="projects-title" id="projects" className="scroll-mt-20 border-t border-line bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading id="projects-title" title={p.title}>
          {p.text}
        </SectionHeading>

        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {p.list.map((project, i) => {
            const Icon = PROJECT_ICONS[i];
            return (
              <li key={project.title} className="group rounded-panel border border-line bg-surface p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
                <span className="grid size-12 place-items-center rounded-card bg-primary-soft text-primary transition-transform duration-300 group-hover:scale-105">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{project.title}</h3>
                <p className="mt-1.5 text-pretty text-ink-2">{project.text}</p>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="flex gap-4 rounded-panel border border-line bg-surface p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-card bg-violet-soft text-violet">
              <Swords className="size-6" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-semibold text-ink">Code Arena</h3>
              <p className="mt-1.5 text-pretty text-ink-2">{p.arenaText}</p>
            </div>
          </div>
          <div className="rounded-panel border border-line bg-surface p-6">
            <div className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-card bg-warning-soft text-warning">
                <Award className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink">{p.rewardsTitle}</h3>
                <p className="mt-1.5 text-pretty text-ink-2">{p.rewardsText}</p>
              </div>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {p.achievements.map((name, i) => {
                const Icon = AWARD_ICONS[i];
                return (
                  <li key={name} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-sm text-ink-2">
                    <Icon className="size-3.5 text-primary" aria-hidden />
                    {name}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
