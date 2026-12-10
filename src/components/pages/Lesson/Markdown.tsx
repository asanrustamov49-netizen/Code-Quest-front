"use client";

import { Fragment, type ReactNode } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { useI18n } from "@/hooks/i18n/useI18n";
import { cn } from "@/utils/cn";

/**
 * Markdown теории без HTML: заголовки, абзацы, списки, цитаты, блоки кода, `код` и **жирный**.
 * Всё незнакомое остаётся обычным текстом — React экранирует его сам.
 */

type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "code"; lang: string; code: string };

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = /^\s*```\s*(\S*)/.exec(line);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++;
      blocks.push({ kind: "code", lang: fence[1], code: code.join("\n") });
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }
    const listMatch = /^\s*([-*]|\d+\.)\s+/.exec(line);
    if (listMatch) {
      const ordered = /\d/.test(listMatch[1]);
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/).test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const text: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) text.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push({ kind: "quote", text: text.join(" ") });
      continue;
    }
    if (line.trim() === "") {
      i++;
      continue;
    }
    const text: string[] = [lines[i++].trim()];
    while (i < lines.length && lines[i].trim() !== "" && !/^(#{1,6}\s|\s*```|\s*([-*]|\d+\.)\s|\s*>)/.test(lines[i])) {
      text.push(lines[i++].trim());
    }
    blocks.push({ kind: "paragraph", text: text.join(" ") });
  }
  return blocks;
}

/** `код` и **жирный** (в том числе **`код`**) внутри строки. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="rounded-md border border-line bg-sunken px-1.5 py-px font-mono text-[0.88em] text-ink">
            {part.slice(1, -1)}
          </code>
        ) : part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-semibold text-ink">
            {/* AI часто пишет **`let`**: код внутри жирного тоже разбираем. */}
            <Inline text={part.slice(2, -2)} />
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

const KEYWORDS =
  "const|let|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|of|in|typeof|class|true|false|null|undefined";
const TOKEN = new RegExp(
  `(\\/\\/.*$)|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b(?:${KEYWORDS})\\b)`,
  "gm",
);

/** Лёгкая подсветка JS: комментарии, строки, числа, ключевые слова. */
export function highlight(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(code.slice(last, index));
    const className = match[1]
      ? "text-ink-2 italic"
      : match[2]
        ? "text-[color-mix(in_srgb,var(--c-success)_75%,var(--c-ink))]"
        : match[3]
          ? "text-[color-mix(in_srgb,var(--c-warning)_70%,var(--c-ink))]"
          : "text-violet";
    nodes.push(
      <span key={index} className={className}>
        {match[0]}
      </span>,
    );
    last = index + match[0].length;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}

/** Блок кода: подпись (язык или имя файла) и кнопка «Копировать код» в шапке. */
export function CodeBlock({ code, label, className }: { code: string; label?: string; className?: string }) {
  const { t } = useI18n();
  return (
    <figure className={cn("overflow-hidden rounded-control border border-line bg-sunken", className)}>
      <figcaption className="flex h-9 items-center justify-between gap-2 border-b border-line pr-1.5 pl-3.5">
        <span className="min-w-0 truncate font-mono text-xs text-ink-3">{label}</span>
        <CopyButton text={code} label={t.copy.code} variant="text" />
      </figcaption>
      <pre className="code-pre overflow-x-auto px-3.5 py-3 font-mono text-sm leading-6 text-ink">
        <code>{highlight(code)}</code>
      </pre>
    </figure>
  );
}

/** `skipFirstHeading` — первый `#` урока повторяет его название, которое уже стоит в шапке страницы. */
export function Markdown({
  source,
  skipFirstHeading = false,
  compact = false,
}: {
  source: string;
  skipFirstHeading?: boolean;
  /** Мельче и плотнее — для ответов наставника в узкой панели. */
  compact?: boolean;
}) {
  let blocks = parseBlocks(source);
  if (skipFirstHeading && blocks[0]?.kind === "heading" && blocks[0].level === 1) blocks = blocks.slice(1);

  return (
    <div className={cn("flex flex-col text-ink-2", compact ? "gap-3 text-[15px] leading-relaxed" : "gap-4 text-[17px] leading-[1.7]")}>
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "heading": {
            const level = Math.min(block.level + 1, 4);
            const Tag = `h${level}` as "h2" | "h3" | "h4";
            return (
              <Tag key={i} className={cn("font-semibold text-ink", level === 2 ? "mt-2 text-xl" : "text-lg")}>
                <Inline text={block.text} />
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p key={i}>
                <Inline text={block.text} />
              </p>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag key={i} className={cn("flex flex-col gap-1.5 pl-6", block.ordered ? "list-decimal" : "list-disc marker:text-primary")}>
                {block.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    <Inline text={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={i} className="border-l-[3px] border-primary bg-primary-soft/50 py-2 pr-3 pl-4 text-ink">
                <Inline text={block.text} />
              </blockquote>
            );
          case "code":
            return <CodeBlock key={i} code={block.code} label={block.lang || undefined} />;
        }
      })}
    </div>
  );
}
