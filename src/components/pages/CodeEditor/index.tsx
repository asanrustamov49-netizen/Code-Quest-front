"use client";

import { CircleAlert, Eye, FileCode2, Play, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useDeferredValue, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { XpGain } from "@/components/ui/XpGain";
import { MentorActions, type MentorControls } from "@/components/pages/Lesson/MentorActions";
import { useCodeDraft } from "@/hooks/exercises/useCodeDraft";
import { useSubmitExercise } from "@/hooks/exercises/useSubmitExercise";
import type { LessonExercise, SubmitResult } from "@/types/lesson";
import { formatValue, OpenTests, TestResults } from "./TestResults";
import { useI18n } from "@/hooks/i18n/useI18n";
import type { Dictionary } from "@/i18n/dictionaries";

const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

/** `mentor` не передаётся там, где наставник выключен (Code Arena). */
function EditorLoading() {
  return <div className="min-h-56 animate-pulse bg-sunken" aria-label={useI18n().t.lesson.code.loadingEditor} />;
}

type Props = {
  exercise: LessonExercise;
  userId: string;
  mentor?: MentorControls;
  onResult: (result: SubmitResult) => void;
  /** Язык курса; `html` — страница со стилями и живой просмотр. */
  language?: "javascript" | "html";
};

/**
 * Живой просмотр страницы ученика. iframe без allow-scripts и allow-same-origin: код не исполняется
 * и не видит ни сайт, ни токен в localStorage. Обновление — с отложенным значением, ввод не тормозит.
 */
function Preview({ code, label, title }: { code: string; label: string; title: string }) {
  const deferred = useDeferredValue(code);
  return (
    <div className="flex min-h-56 flex-col overflow-hidden rounded-control border border-line-strong">
      <div className="flex items-center gap-2 border-b border-line bg-sunken px-3 py-1.5">
        <Eye className="size-4 text-ink-3" aria-hidden />
        <span className="font-mono text-xs text-ink-2">{title}</span>
      </div>
      <iframe title={label} sandbox="" srcDoc={deferred} className="min-h-56 w-full flex-1 bg-white" />
    </div>
  );
}

/** Что пошло не так в попытке — текстом для наставника: итог проверки и упавшие открытые тесты. */
function describeFailure(result: SubmitResult, c: Dictionary["lesson"]["code"]): string {
  const lines = [result.feedback];
  for (const t of result.tests ?? []) {
    if (t.passed || t.hidden) continue;
    if (t.error) lines.push(c.failureError(t.name, t.error));
    else lines.push(c.failureValue(t.name, formatValue(t.expected), formatValue(t.actual)));
  }
  return lines.join("\n");
}

/** Задание с кодом (`code`, `fix_bug`): редактор, проверка в песочнице backend, тесты и вывод консоли. */
export default function CodeExercise({ exercise, userId, mentor, onResult, language = "javascript" }: Props) {
  const web = language === "html";
  const { t } = useI18n();
  const c = t.lesson.code;
  const checkLabel = t.lesson.check;
  const starter = exercise.starterCode ?? "";
  const { code, setCode, reset, revision, changed } = useCodeDraft(userId, exercise.id, starter);
  const { submit, status, error } = useSubmitExercise();
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);
  const hintId = useId();

  const checking = status === "loading";

  const check = async () => {
    if (checking || code.trim() === "") return;
    const response = await submit({ id: exercise.id, answer: { code } });
    if (!response) return;
    setResult(response);
    setAttempt((n) => n + 1);
    setLastError(response.passed ? null : describeFailure(response, c));
    onResult(response);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className={web ? "grid gap-4 xl:grid-cols-2" : "contents"}>
      <div className="min-w-0 overflow-hidden rounded-control border border-line-strong focus-within:border-primary focus-within:ring-3 focus-within:ring-primary-soft">
        <div className="flex items-center gap-2 border-b border-line bg-sunken px-3 py-1.5">
          <FileCode2 className="size-4 text-ink-3" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-2">
            {web ? "index.html" : exercise.type === "fix_bug" ? "fix.js" : "solution.js"}
          </span>
          <button
            type="button"
            onClick={() => {
              reset();
              setResult(null);
              setLastError(null);
            }}
            disabled={!changed}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            {c.reset}
          </button>
        </div>
        <Editor
          key={revision}
          initialValue={code}
          onChange={setCode}
          onSubmit={() => void check()}
          label={c.editorLabel[exercise.type === "fix_bug" ? "fix_bug" : "code"]}
          describedBy={hintId}
          language={language}
          {...(web ? { placeholderText: c.placeholderHtml } : {})}
        />
      </div>
      {web && <Preview code={code} label={c.previewLabel} title={c.preview} />}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p id={hintId} className="kbd-hint hidden text-xs text-ink-3 sm:block">
          <kbd className="font-mono">Ctrl/⌘</kbd> + <kbd className="font-mono">Enter</kbd> — {c.keysCheck} ·{" "}
          <kbd className="font-mono">Tab</kbd> — {web ? c.keysExpand : c.keysIndent} · <kbd className="font-mono">Esc</kbd>, {c.keysThen} <kbd className="font-mono">Tab</kbd> — {c.keysLeave}
        </p>
        <div className="relative shrink-0">
          {result && result.xpAwarded > 0 && <XpGain key={attempt} amount={result.xpAwarded} />}
          <Button
            size="lg"
            className="w-full sm:w-auto"
            icon={<Play className="size-4 fill-current" />}
            disabled={code.trim() === ""}
            state={checking ? "loading" : status === "error" ? "error" : result?.passed ? "success" : "idle"}
            onClick={() => void check()}
          >
            {checking ? checkLabel.loading : checkLabel.idle}
          </Button>
        </div>
      </div>

      <div aria-live="polite" className="flex flex-col gap-3">
        {status === "error" && error && (
          <p role="alert" className="flex items-start gap-2 text-danger">
            <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            {error.message}
          </p>
        )}
        {result && status === "success" && <TestResults result={result} />}
      </div>

      {!result && exercise.tests && exercise.tests.length > 0 && <OpenTests tests={exercise.tests} />}
      {!result && exercise.solved && <p className="text-sm text-ink-3">{c.alreadySolved}</p>}

      {mentor && <MentorActions {...mentor} answer={code} error={lastError} canExplainCode solved={exercise.solved} />}
    </div>
  );
}
