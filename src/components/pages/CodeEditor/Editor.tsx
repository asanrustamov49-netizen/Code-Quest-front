"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";
import { useI18n } from "@/hooks/i18n/useI18n";

/**
 * Редактор JavaScript на CodeMirror 6 — только то, что нужно новичку: номера строк, подсветка,
 * автоотступ, парные скобки, история. Без автодополнения и поиска. Цвета — токены темы.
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
});

const highlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.operatorKeyword], color: "var(--c-violet)" },
  { tag: [tags.string, tags.special(tags.string)], color: "color-mix(in srgb, var(--c-success) 75%, var(--c-ink))" },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: "color-mix(in srgb, var(--c-warning) 70%, var(--c-ink))" },
  { tag: [tags.lineComment, tags.blockComment], color: "var(--c-ink-2)", fontStyle: "italic" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "var(--c-primary)" },
  { tag: tags.propertyName, color: "var(--c-sky)" },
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
};

export default function Editor({ initialValue, onChange, onSubmit, label, describedBy }: Props) {
  const placeholderText = useI18n().t.lesson.code.placeholder;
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
          javascript(),
          syntaxHighlighting(highlight),
          theme,
          placeholder(placeholderText),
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
