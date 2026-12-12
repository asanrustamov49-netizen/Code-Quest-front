"use client";

import { acceptCompletion, autocompletion, closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { html, htmlLanguage } from "@codemirror/lang-html";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";
import { emmetCompletions, expandEmmet, jsMemberCompletions } from "./completions";

/**
 * Редактор на CodeMirror 6 (JavaScript или HTML со стилями) с привычками VS Code: подсказки по мере
 * ввода (Tab / Enter — принять, Esc — закрыть, Ctrl+Space — открыть), автозакрытие тегов, Emmet в HTML
 * (`ul>li*3` + Tab), Ctrl+/ — комментарий, Alt+↑/↓ — перенос строки. Цвета — токены темы.
 */

const theme = EditorView.theme({
  "&": { color: "var(--c-ink)", backgroundColor: "var(--c-surface)", fontSize: "14px" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.7" },
  ".cm-content": { padding: "12px 0", caretColor: "var(--c-primary)", minHeight: "224px" },
  ".cm-gutter": { minHeight: "224px" },
  ".cm-line": { padding: "0 16px 0 12px" },
  ".cm-gutters": { backgroundColor: "var(--c-sunken)", color: "var(--c-ink-3)", border: "none", borderRight: "1px solid var(--c-line)" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px 0 14px", minWidth: "36px" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--c-primary-soft) 45%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--c-primary-soft)", color: "var(--c-primary)" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--c-primary)", borderLeftWidth: "2px" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
    backgroundColor: "color-mix(in srgb, var(--c-primary) 22%, transparent) !important",
  },
  ".cm-matchingBracket": { backgroundColor: "var(--c-primary-soft)", outline: "1px solid var(--c-primary)" },
  ".cm-placeholder": { color: "var(--c-ink-3)" },
  // список подсказок — как виджет подсказок VS Code: плотный, моноширинный, выбранная строка — акцентом
  ".cm-tooltip": { border: "1px solid var(--c-line-strong)", backgroundColor: "var(--c-surface)", borderRadius: "8px", overflow: "hidden" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul": { fontFamily: "var(--font-mono)", fontSize: "13px", maxHeight: "14em", minWidth: "220px", padding: "4px" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li": { padding: "3px 8px", borderRadius: "5px", color: "var(--c-ink)", lineHeight: "1.5" },
  ".cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--c-primary)", color: "var(--c-on-primary)" },
  ".cm-completionDetail": { marginLeft: "12px", fontStyle: "normal", color: "var(--c-ink-3)", fontSize: "12px" },
  "li[aria-selected] .cm-completionDetail": { color: "inherit", opacity: "0.8" },
  ".cm-completionMatchedText": { textDecoration: "none", fontWeight: "600", color: "var(--c-primary)" },
  "li[aria-selected] .cm-completionMatchedText": { color: "inherit" },
  ".cm-completionIcon": { width: "1.2em", opacity: "0.75", paddingRight: "6px" },
  ".cm-completionInfo": { padding: "6px 10px", fontSize: "12px", color: "var(--c-ink-2)" },
});

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.operatorKeyword], color: "var(--c-violet)" },
  { tag: [tags.string, tags.special(tags.string)], color: "color-mix(in srgb, var(--c-success) 75%, var(--c-ink))" },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: "color-mix(in srgb, var(--c-warning) 70%, var(--c-ink))" },
  { tag: [tags.lineComment, tags.blockComment], color: "var(--c-ink-2)", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "var(--c-primary)" },
  { tag: tags.propertyName, color: "var(--c-sky)" },
  // HTML и CSS
  { tag: tags.tagName, color: "var(--c-primary)" },
  { tag: tags.attributeName, color: "var(--c-sky)" },
  { tag: tags.attributeValue, color: "color-mix(in srgb, var(--c-success) 75%, var(--c-ink))" },
  { tag: [tags.angleBracket, tags.punctuation], color: "var(--c-ink-3)" },
  { tag: [tags.className, tags.labelName], color: "color-mix(in srgb, var(--c-warning) 70%, var(--c-ink))" },
  { tag: tags.unit, color: "color-mix(in srgb, var(--c-warning) 70%, var(--c-ink))" },
  { tag: tags.invalid, color: "var(--c-danger)" },
]);

/** Текст задаётся один раз при создании; чтобы заменить его (сброс), родитель меняет `key`. */
type Props = {
  initialValue: string;
  onChange: (value: string) => void;
  /** Ctrl/⌘ + Enter. */
  onSubmit: () => void;
  label: string;
  describedBy?: string;
  /** `html` — страница со стилями в `<style>` (курс HTML и CSS). */
  language?: "javascript" | "html";
  placeholderText?: string;
};

export default function Editor({ initialValue, onChange, onSubmit, label, describedBy, language = "javascript", placeholderText }: Props) {
  const defaultPlaceholder = useI18n().t.lesson.code.placeholder;
  const host = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onChange, onSubmit });

  useEffect(() => {
    handlers.current = { onChange, onSubmit };
  });

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          language === "html" ? [html({ matchClosingTags: false }), htmlLanguage.data.of({ autocomplete: emmetCompletions })] : [javascript(), javascriptLanguage.data.of({ autocomplete: jsMemberCompletions })],
          autocompletion({ icons: true, maxRenderedOptions: 30 }),
          // Tab — как в VS Code: принять подсказку, иначе раскрыть Emmet, иначе отступ
          Prec.high(keymap.of([{ key: "Tab", run: (view) => acceptCompletion(view) || (language === "html" && expandEmmet(view)) }])),
          syntaxHighlighting(highlight),
          theme,
          placeholder(placeholderText ?? defaultPlaceholder),
          EditorState.tabSize.of(2),
          keymap.of([
            { key: "Mod-Enter", preventDefault: true, run: () => (handlers.current.onSubmit(), true) },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.contentAttributes.of({
            "aria-label": label,
            ...(describedBy ? { "aria-describedby": describedBy } : {}),
            spellcheck: "false",
            autocapitalize: "off",
            autocorrect: "off",
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) handlers.current.onChange(update.state.doc.toString());
          }),
        ],
      }),
    });
    return () => editor.destroy();
    // Редактор создаётся один раз на маунт; новый текст — через смену key у родителя.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="[&_.cm-scroller]:max-h-[60vh]" />;
}
