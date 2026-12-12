import { completeFromList, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";
import { htmlLanguage } from "@codemirror/lang-html";
import type { EditorView } from "@codemirror/view";

/**
 * Подсказки и сокращения «как в VS Code» поверх стандартных источников CodeMirror:
 * методы после точки в JavaScript и Emmet-сокращения в HTML (`h1`, `p.note`, `ul>li*3`, `!` + Tab).
 */

/** Метод вставляется со скобками, курсор — между ними, как в VS Code. */
const method = (label: string, detail: string, boost = 0): Completion => ({
  label,
  type: "method",
  detail,
  boost,
  apply: (view, _completion, from, to) => {
    view.dispatch({ changes: { from, to, insert: `${label}()` }, selection: { anchor: from + label.length + 1 }, userEvent: "input.complete" });
  },
});
const prop = (label: string, detail: string): Completion => ({ label, type: "property", detail });

const CONSOLE: Completion[] = [method("log", "console", 10), method("warn", "console"), method("error", "console"), method("table", "console")];
const MEMBERS: Completion[] = [
  prop("length", "string · array"),
  method("push", "array"),
  method("pop", "array"),
  method("map", "array"),
  method("filter", "array"),
  method("forEach", "array"),
  method("reduce", "array"),
  method("find", "array"),
  method("includes", "string · array"),
  method("indexOf", "string · array"),
  method("join", "array"),
  method("slice", "string · array"),
  method("split", "string"),
  method("trim", "string"),
  method("toUpperCase", "string"),
  method("toLowerCase", "string"),
  method("toFixed", "number"),
];
const membersSource = completeFromList(MEMBERS);

/** После `console.` — методы консоли, после любого другого `x.` — частые методы строк и массивов. */
export function jsMemberCompletions(context: CompletionContext): CompletionResult | null {
  const before = context.matchBefore(/[\w$]+\.\w*$/);
  if (!before) return null;
  const dot = before.text.lastIndexOf(".");
  const from = before.from + dot + 1;
  if (before.text.slice(0, dot) === "console") return { from, options: CONSOLE, validFor: /^\w*$/ };
  const result = membersSource(context);
  return result && !(result instanceof Promise) ? { ...result, from } : null;
}

// ---------- Emmet ----------

/** Сокращение раскрывается только для настоящих тегов: слово «hello» + Tab остаётся отступом. */
const KNOWN = new Set("a abbr article aside b blockquote body br button caption code div em footer form h1 h2 h3 h4 h5 h6 head header hr html i img input label li link main meta nav ol option p pre section select small span strong style table tbody td textarea th thead title tr u ul".split(" "));
const VOID = new Set(["br", "hr", "img", "input", "meta", "link", "source", "area", "col", "wbr"]);
const SKELETON =
  '<!DOCTYPE html>\n<html lang="ru">\n<head>\n  <meta charset="UTF-8">\n  <title>Документ</title>\n</head>\n<body>\n  |\n</body>\n</html>';
const ABBR = /(?:^|[\s>])((?:[a-z][a-z0-9]*(?:[.#][\w-]+)*(?:\*\d{1,2})?)(?:>[a-z][a-z0-9]*(?:[.#][\w-]+)*(?:\*\d{1,2})?)*|!)$/i;

function element(part: string, inner: string, indent: string): string {
  const m = /^([a-z][a-z0-9]*)((?:[.#][\w-]+)*)(?:\*(\d{1,2}))?$/i.exec(part);
  if (!m) return "";
  const tag = m[1]!.toLowerCase();
  if (!KNOWN.has(tag)) return "";
  const classes = [...m[2]!.matchAll(/\.([\w-]+)/g)].map((c) => c[1]);
  const id = /#([\w-]+)/.exec(m[2]!)?.[1];
  const attrs = (id ? ` id="${id}"` : "") + (classes.length ? ` class="${classes.join(" ")}"` : "") + (tag === "a" ? ' href="|"' : "") + (tag === "img" ? ' src="|" alt=""' : "");
  const count = Math.min(Number(m[3] ?? 1), 20);
  const one = VOID.has(tag) ? `<${tag}${attrs}>` : `<${tag}${attrs}>${inner}</${tag}>`;
  return Array.from({ length: count }, () => one).join(`\n${indent}`);
}

/** `ul>li*3` → вложенная разметка; `|` — где встанет курсор. */
export function expandAbbreviation(abbr: string, indent = ""): string | null {
  if (abbr === "!") return SKELETON;
  const parts = abbr.split(">");
  let inner = "|";
  for (let i = parts.length - 1; i >= 0; i--) {
    const childIndent = indent + "  ".repeat(i + 1);
    const hasChild = i < parts.length - 1;
    const content = hasChild ? `\n${childIndent}${inner}\n${indent}${"  ".repeat(i)}` : inner;
    const html = element(parts[i]!, content, indent + "  ".repeat(i));
    if (!html) return null;
    inner = html;
  }
  return inner;
}

/** Tab в HTML: раскрыть сокращение перед курсором. Не срабатывает внутри `<style>` и тегов. */
export function expandEmmet(view: EditorView): boolean {
  const { state } = view;
  const range = state.selection.main;
  if (!range.empty || !htmlLanguage.isActiveAt(state, range.head, -1)) return false;
  const line = state.doc.lineAt(range.head);
  const before = line.text.slice(0, range.head - line.from);
  if (/<[^>]*$/.test(before)) return false; // курсор внутри тега
  const m = ABBR.exec(before);
  if (!m) return false;
  const abbr = m[1]!;
  const indent = /^\s*/.exec(line.text)![0];
  const expanded = expandAbbreviation(abbr, indent);
  if (!expanded) return false;
  const cursor = expanded.indexOf("|");
  const text = expanded.replace(/\|/g, "");
  const from = range.head - abbr.length;
  view.dispatch({ changes: { from, to: range.head, insert: text }, selection: { anchor: from + (cursor === -1 ? text.length : cursor) }, userEvent: "input.complete" });
  return true;
}

/** Emmet в списке подсказок, как в VS Code: набрали `ul>li*3` — в списке «Emmet»; Tab или Enter раскрывает. */
export function emmetCompletions(context: CompletionContext): CompletionResult | null {
  const { state, pos } = context;
  const line = state.doc.lineAt(pos);
  const before = line.text.slice(0, pos - line.from);
  if (/<[^>]*$/.test(before)) return null;
  const m = ABBR.exec(before);
  if (!m) return null;
  const abbr = m[1]!;
  // в списке — только сокращение с новой строки: текст внутри тегов (`<p>A b`) не перебивается подсказкой
  if (before.slice(0, before.length - abbr.length).trim() !== "" || abbr !== abbr.toLowerCase()) return null;
  const preview = expandAbbreviation(abbr);
  if (!preview) return null;
  return {
    from: pos - abbr.length,
    filter: false,
    options: [
      {
        label: abbr,
        detail: "Emmet",
        type: "keyword",
        info: preview.replace(/\|/g, ""),
        apply: (view) => {
          view.dispatch({ selection: { anchor: pos } });
          expandEmmet(view);
        },
      },
    ],
  };
}
