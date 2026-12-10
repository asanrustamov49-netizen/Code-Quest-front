"use client";

import { ArrowRight, Check, ChevronDown, Compass, MapPin, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import Link from "@/components/ui/Link";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useGuideVisits } from "@/hooks/ui/useGuideVisits";
import { cn } from "@/utils/cn";
import { getNavItems, isActive } from "./navigation";

type Tab = "tours" | "faq" | "keys";

/** Путеводитель (компас в шапке): разделы сайта с прогрессом изучения, частые вопросы и горячие клавиши. */
export function Guide({ courseId }: { courseId: number | null }) {
  const { t } = useI18n();
  const g = t.guide;
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>("tours");
  const sections = getNavItems(courseId).filter((item) => item.available && item.key in g.sections) as (ReturnType<typeof getNavItems>[number] & { key: keyof typeof g.sections })[];
  const current = sections.find((item) => isActive(pathname, item.href)) ?? null;
  const visited = useGuideVisits(current?.key ?? null);
  const done = sections.filter((s) => visited.includes(s.key)).length;
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={g.open}
        title={g.open}
        className="hidden size-9 place-items-center rounded-control border border-line bg-surface text-ink-2 transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:grid"
      >
        <Compass className="size-[18px]" aria-hidden />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="guide-title"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="search-dialog m-auto max-h-[min(720px,calc(100dvh-32px))] w-[min(720px,calc(100vw-24px))] max-w-none overflow-hidden rounded-panel border border-line bg-surface p-0 text-ink shadow-[0_24px_60px_-16px_rgb(15_23_60/0.45)] backdrop:bg-scrim open:flex open:flex-col"
      >
        <div className="relative shrink-0 border-b border-line px-5 pt-5 sm:px-6">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[image:var(--g-wash)] opacity-70" />
          <div className="relative flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary" aria-hidden>
              <Compass className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="guide-title" className="text-lg font-semibold text-ink">{g.title}</h2>
              <p className="text-sm text-ink-3">{g.lead}</p>
            </div>
            <button type="button" onClick={close} aria-label={g.close} className="grid size-8 place-items-center rounded-control text-ink-3 hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              <X className="size-[18px]" aria-hidden />
            </button>
          </div>
          <div role="tablist" aria-label={g.title} className="relative mt-4 flex gap-1 overflow-x-auto">
            {(Object.keys(g.tabs) as Tab[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn(
                  "-mb-px shrink-0 border-b-2 px-3 pb-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  tab === key ? "border-primary font-medium text-primary" : "border-transparent text-ink-3 hover:text-ink",
                )}
              >
                {g.tabs[key]}
              </button>
            ))}
          </div>
        </div>

        <div role="tabpanel" className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === "tours" && (
            <>
              <div className="flex items-center gap-3">
                <p className="shrink-0 text-sm font-medium text-ink">{g.progress(done, sections.length)}</p>
                <ProgressBar className="flex-1" value={done} max={sections.length} size="sm" label={g.progress(done, sections.length)} />
              </div>
              {current && (
                <div className="mt-4 flex items-start gap-3 rounded-card border border-primary/30 bg-primary-soft p-4">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {g.recommended}: {t.nav[current.key]}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-2">{g.sections[current.key]}</p>
                  </div>
                </div>
              )}
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {sections.map(({ key, href, icon: Icon }) => {
                  const seen = visited.includes(key);
                  const here = current?.key === key;
                  return (
                    <li key={key} className="flex flex-col rounded-card border border-line p-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-control bg-sunken text-ink-2" aria-hidden>
                          <Icon className="size-4" />
                        </span>
                        <p className="min-w-0 flex-1 truncate font-medium text-ink">{t.nav[key]}</p>
                        {seen && (
                          <span className="flex items-center gap-1 text-xs text-success">
                            <Check className="size-3.5" aria-hidden />
                            {g.visited}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 flex-1 text-sm text-pretty text-ink-3">{g.sections[key]}</p>
                      {here ? (
                        <p className="mt-3 text-sm font-medium text-ink-3">{g.here}</p>
                      ) : (
                        <Link href={href} onClick={close} className="mt-3 inline-flex items-center gap-1 self-start rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                          {g.go}
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {tab === "faq" && (
            <div className="flex flex-col gap-2">
              {g.faq.map((item) => (
                <details key={item.q} className="group rounded-card border border-line px-4 open:bg-sunken/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 font-medium text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <ChevronDown className="size-4 shrink-0 text-ink-3 transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="pb-4 text-sm text-pretty text-ink-2">{item.a}</p>
                </details>
              ))}
            </div>
          )}

          {tab === "keys" && (
            <ul className="divide-y divide-line rounded-card border border-line">
              {g.keys.map((item) => (
                <li key={item.keys.join("+") + item.label} className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="text-sm text-ink-2">{item.label}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    {item.keys.map((k) => (
                      <kbd key={k} className="min-w-7 rounded-md border border-b-2 border-line bg-surface px-2 py-0.5 text-center font-mono text-xs text-ink-2">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
