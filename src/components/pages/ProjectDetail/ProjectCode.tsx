"use client";

import { CircleAlert, FileCode2, Play, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { OpenTests, TestResults } from "@/components/pages/CodeEditor/TestResults";
import { Button } from "@/components/ui/Button";
import { XpGain } from "@/components/ui/XpGain";
import { useCodeDraft } from "@/hooks/exercises/useCodeDraft";
import { useCompleteProject } from "@/hooks/projects/useCompleteProject";
import type { ProjectCompleteResult, ProjectDetail } from "@/types/project";
import { useI18n } from "@/hooks/i18n/useI18n";

const Editor = dynamic(() => import("@/components/pages/CodeEditor/Editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

function EditorLoading() {
  return <div className="min-h-56 animate-pulse bg-sunken" aria-label={useI18n().t.lesson.code.loadingEditor} />;
}

type Props = { project: ProjectDetail; userId: string; onResult: (result: ProjectCompleteResult) => void };

/**
 * Код проекта: редактор с черновиком (`project-<id>`), сдача в песочницу backend, тесты и консоль.
 * Без черновика открывается последний сданный код, «Сбросить» возвращает стартовый.
 */
export function ProjectCode({ project, userId, onResult }: Props) {
  const { t } = useI18n();
  const pr = t.projects;
  const c = t.lesson.code;
  const { code, setCode, reset, revision, changed } = useCodeDraft(
    userId,
    `project-${project.id}`,
    project.starterCode,
    project.submittedCode ?? project.starterCode,
  );
  const { submit, status, error } = useCompleteProject();
  const [result, setResult] = useState<ProjectCompleteResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const hintId = useId();
  const checking = status === "loading";

  const check = async () => {
    if (checking || code.trim() === "") return;
    const response = await submit({ id: project.id, code });
    if (!response) return;
    setResult(response);
    setAttempt((n) => n + 1);
    onResult(response);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-control border border-line-strong bg-surface focus-within:border-primary focus-within:ring-3 focus-within:ring-primary-soft">
        <div className="flex items-center gap-2 border-b border-line bg-sunken px-3 py-1.5">
          <FileCode2 className="size-4 text-ink-3" aria-hidden />
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-2">{project.slug}.js</span>
          <button
            type="button"
            onClick={() => {
              reset();
              setResult(null);
            }}
            disabled={!changed}
            title={pr.resetTitle}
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
          label={pr.editorLabel(project.title)}
          describedBy={hintId}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p id={hintId} className="kbd-hint hidden text-xs text-ink-3 sm:block">
          <kbd className="font-mono">Ctrl/⌘</kbd> + <kbd className="font-mono">Enter</kbd> — {pr.keysSubmit} · <kbd className="font-mono">Esc</kbd>, {c.keysThen}{" "}
          <kbd className="font-mono">Tab</kbd> — {c.keysLeave}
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
            {checking ? t.lesson.check.loading : pr.submit}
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

      {!result && project.tests.length > 0 && <OpenTests tests={project.tests} hiddenNote={false} />}
    </div>
  );
}
