"use client";

import { BookOpen, CornerDownLeft, FolderKanban, Layers, Search, Swords, Trophy, X, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { useSearchData, type SearchData } from "@/hooks/search/useSearchData";
import { cn } from "@/utils/cn";
import { expandQuery, score } from "@/utils/search";
import { getNavItems, type NavKey } from "./navigation";

type Kind = "page" | "lesson" | "module" | "project" | "arena" | "achievement";
type Entry = { kind: Kind; title: string; sub?: string; text: string; href: string; icon: LucideIcon };
const KIND_ORDER: Kind[] = ["page", "lesson", "module", "project", "arena", "achievement"];
const KIND_ICON: Record<Exclude<Kind, "page">, LucideIcon> = { lesson: BookOpen, module: Layers, project: FolderKanban, arena: Swords, achievement: Trophy };
const LIMIT = 30;

/**
 * Быстрый поиск в шапке (Ctrl+K или «/»): разделы сайта, уроки и модули курса, проекты, задачи Arena и достижения.
 * Понимает «жаваскрипт», «js» и т. п. Данные индекса грузятся при первом открытии.
 */
export function QuickSearch({ courseId, admin }: { courseId: number | null; admin: boolean }) {
  const { t, path } = useI18n();
  const s = t.search;
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const data = useSearchData(open);

  const show = useCallback(() => {
    const d = dialogRef.current;
    if (!d || d.open) return;
    d.showModal();
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.select());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        show();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show]);
  const hide = () => dialogRef.current?.close();

  const entries = useMemo(() => {
    const pages: Entry[] = getNavItems(courseId, admin)
      .filter((item) => item.available)
      .map((item) => ({
        kind: "page",
        title: t.nav[item.key],
        sub: (t.guide.sections as Partial<Record<NavKey, string>>)[item.key],
        text: s.keywords[item.key as NavKey] ?? "",
        href: item.href,
        icon: item.icon,
      }));
    return [...pages, ...(data.status === "ready" ? fromData(data.data, t.course.module) : [])];
  }, [courseId, admin, t, s.keywords, data]);

  const results = useMemo(() => {
    // пустой запрос — сразу все разделы сайта (с пояснением) и модули курса
    if (!query.trim()) return entries.filter((e) => e.kind === "page" || e.kind === "module");
    const terms = expandQuery(query);
    return entries
      .map((e) => ({ e, sc: score(terms, e.title, `${e.sub ?? ""} ${e.text}`) }))
      .filter((r) => r.sc > 0)
      .sort((a, b) => KIND_ORDER.indexOf(a.e.kind) - KIND_ORDER.indexOf(b.e.kind) || b.sc - a.sc)
      .slice(0, LIMIT)
      .map((r) => r.e);
  }, [entries, query]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    hide();
    router.push(path(entry.href));
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!results.length) return;
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Escape") {
      // type="search" сам стирает текст по Esc — закрываем окно сразу
      e.preventDefault();
      hide();
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={s.label}
        aria-keyshortcuts="Control+K"
        className="group flex h-10 shrink-0 items-center gap-2 rounded-control border border-line bg-surface px-2.5 text-sm text-ink-3 transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:w-56 md:px-3 lg:w-72 xl:w-[400px]"
      >
        <Search className="size-[18px] shrink-0" aria-hidden />
        <span className="hidden flex-1 truncate text-left md:inline">{s.open}…</span>
        <kbd className="kbd-hint hidden rounded-md border border-line bg-sunken px-1.5 font-mono text-[11px] text-ink-3 md:inline">Ctrl K</kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={s.label}
        onClose={() => {
          setOpen(false);
          setQuery("");
          setActive(0);
        }}
        onClick={(e) => e.target === e.currentTarget && hide()}
        className="search-dialog m-0 mx-auto mt-[8vh] w-[min(640px,calc(100vw-24px))] max-w-none overflow-hidden rounded-panel border border-line bg-surface p-0 text-ink shadow-[0_24px_60px_-16px_rgb(15_23_60/0.45)] backdrop:bg-scrim"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-5 shrink-0 text-ink-3" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            aria-label={s.label}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            placeholder={s.placeholder}
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-3 [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="button" onClick={hide} aria-label={s.close} className="grid size-8 place-items-center rounded-control text-ink-3 hover:bg-sunken hover:text-ink">
            <X className="size-[18px]" aria-hidden />
          </button>
        </div>

        <div className="max-h-[min(60vh,480px)] overflow-y-auto p-2">
          {data.status === "error" && <p className="px-3 py-2 text-xs text-warning">{s.error}</p>}
          {!query.trim() && <p className="px-3 pt-1 pb-1 text-xs text-ink-3">{s.hint}</p>}
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-ink-3" role="status">
              {data.status === "loading" ? s.loading : s.empty(query.trim())}
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label={s.count(results.length)}>
              {results.map((entry, i) => {
                const header = entry.kind !== results[i - 1]?.kind ? s.groups[entry.kind] : null;
                const Icon = entry.icon;
                return (
                  <li key={`${entry.kind}-${entry.href}-${entry.title}`} role="presentation">
                    {header && <p className="px-3 pt-3 pb-1.5 text-xs font-medium text-ink-3">{header}</p>}
                    <div
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onPointerMove={() => setActive(i)}
                      onClick={() => go(entry)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 transition-colors",
                        i === active ? "bg-primary-soft text-primary" : "text-ink-2",
                      )}
                    >
                      <span className={cn("grid size-8 shrink-0 place-items-center rounded-control", i === active ? "bg-surface" : "bg-sunken")}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-sm font-medium", i === active ? "text-primary" : "text-ink")}>{entry.title}</span>
                        {entry.sub && <span className="block truncate text-xs text-ink-3">{entry.sub}</span>}
                      </span>
                      {i === active && <CornerDownLeft className="size-4 shrink-0" aria-hidden />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <p className="hidden border-t border-line px-4 py-2 text-xs text-ink-3 sm:block">{s.keys}</p>
      </dialog>
    </>
  );
}

function fromData({ course, projects, arena, achievements }: SearchData, moduleLabel: (n: number) => string): Entry[] {
  const out: Entry[] = [];
  if (course) {
    for (const m of course.modules) {
      const mod = `${moduleLabel(m.position)} · ${m.title}`;
      out.push({ kind: "module", title: m.title, sub: course.title, text: `${m.description} ${course.title} javascript`, href: `/courses/${course.id}`, icon: KIND_ICON.module });
      for (const l of m.lessons) {
        out.push({ kind: "lesson", title: `${m.position}.${l.position} ${l.title}`, sub: mod, text: `${course.title} ${m.description} javascript`, href: `/lessons/${l.id}`, icon: KIND_ICON.lesson });
      }
    }
  }
  for (const p of projects) out.push({ kind: "project", title: p.title, sub: p.description, text: "javascript", href: `/projects/${p.id}`, icon: KIND_ICON.project });
  for (const a of arena) {
    const title = a.prompt.split("\n").find((line) => line.trim())?.replace(/[#*`]/g, "").trim() ?? a.slug;
    out.push({ kind: "arena", title: title.slice(0, 90), text: `${a.prompt} ${a.slug} javascript`, href: `/arena/${a.id}`, icon: KIND_ICON.arena });
  }
  for (const a of achievements) out.push({ kind: "achievement", title: a.title, sub: a.description, text: "", href: "/achievements", icon: KIND_ICON.achievement });
  return out;
}
