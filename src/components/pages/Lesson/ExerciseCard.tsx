"use client";

import { CircleAlert } from "lucide-react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CheckMark } from "@/components/ui/CheckMark";
import { XpGain } from "@/components/ui/XpGain";
import { useSubmitExercise } from "@/hooks/exercises/useSubmitExercise";
import type { ExerciseAnswer, ExerciseType, LessonExercise, SubmitResult } from "@/types/lesson";
import { cn } from "@/utils/cn";

/** Редактор кода (CodeMirror) грузится лениво — только когда в уроке есть задание с кодом. */
const CodeExercise = dynamic(() => import("@/components/pages/CodeEditor"), {
  ssr: false,
  loading: () => <div aria-hidden className="h-56 rounded-card border border-line bg-sunken" />,
});
import { ChoiceField, FillBlankField, OutputField, type Verdict } from "./AnswerFields";
import { Inline } from "./Markdown";
import { MentorActions, type MentorControls } from "./MentorActions";
import { useI18n } from "@/hooks/i18n/useI18n";


export const isCodeExercise = (e: { type: ExerciseType }) => e.type === "code" || e.type === "fix_bug";

type Props = {
  exercise: LessonExercise;
  number: number;
  userId: string;
  mentor: MentorControls;
  onResult: (result: SubmitResult) => void;
  language?: "javascript" | "html";
};

export function ExerciseCard({ exercise, number, userId, mentor, onResult, language = "javascript" }: Props) {
  const { t } = useI18n();
  const code = isCodeExercise(exercise);
  return (
    <section
      id={`exercise-${exercise.id}`}
      aria-labelledby={`exercise-${exercise.id}-title`}
      className={cn(
        "scroll-mt-24 rounded-card border bg-surface shadow-raise",
        exercise.solved ? "border-success/45" : "border-line",
      )}
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <span
          aria-hidden
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full border-2 font-mono text-sm font-medium",
            exercise.solved ? "border-success bg-success text-on-primary" : "border-line-strong text-ink-2",
          )}
        >
          {exercise.solved ? <CheckMark className="size-4" animated={false} /> : number}
        </span>
        <p className="min-w-0 flex-1 text-sm text-ink-3">
          {t.lesson.exercise(number, t.lesson.types[exercise.type] ?? exercise.type)}
        </p>
        {exercise.solved ? (
          <Badge tone="success">{t.lesson.solved}</Badge>
        ) : (
          <span className="font-mono text-xs text-violet">+{exercise.xpReward} XP</span>
        )}
      </header>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <h3 id={`exercise-${exercise.id}-title`} className="text-lg font-medium leading-snug text-ink">
          <Inline text={exercise.prompt} />
        </h3>
        {code ? (
          <CodeExercise exercise={exercise} userId={userId} mentor={mentor} onResult={onResult} language={language} />
        ) : (
          <AnswerForm exercise={exercise} mentor={mentor} onResult={onResult} />
        )}
      </div>
    </section>
  );
}

function initialValues(exercise: LessonExercise) {
  const blanks = exercise.type === "fill_blank" ? Math.max(1, (exercise.starterCode ?? "").split("___").length - 1) : 0;
  return Array.from({ length: blanks }, () => "");
}

/** Ответ ученика текстом — наставник видит, что он выбрал или написал. */
function answerText(exercise: LessonExercise, index: number | null, values: string[], output: string) {
  if (exercise.type === "choice" || exercise.type === "concept") return index === null ? "" : (exercise.choices?.[index] ?? "");
  if (exercise.type === "fill_blank") {
    const parts = (exercise.starterCode ?? "___").split("___");
    return values.every((v) => v.trim() === "") ? "" : parts.map((part, i) => part + (i < values.length ? values[i] || "___" : "")).join("");
  }
  return output;
}

type FormProps = { exercise: LessonExercise; mentor: MentorControls; onResult: (result: SubmitResult) => void };

function AnswerForm({ exercise, mentor, onResult }: FormProps) {
  const { t } = useI18n();
  const { submit, status, error, reset } = useSubmitExercise();
  const [index, setIndex] = useState<number | null>(null);
  const [values, setValues] = useState(() => initialValues(exercise));
  const [output, setOutput] = useState("");
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);

  const answer: ExerciseAnswer | null =
    exercise.type === "choice" || exercise.type === "concept"
      ? index === null
        ? null
        : { index }
      : exercise.type === "fill_blank"
        ? values.every((v) => v.trim() !== "")
          ? { values }
          : null
        : output.trim() === ""
          ? null
          : { output };

  const verdict: Verdict = result ? (result.passed ? "passed" : "failed") : null;

  const edit = () => {
    if (result || status === "error") {
      setResult(null);
      reset();
    }
  };

  const check = async () => {
    if (!answer) return;
    setResult(null);
    const response = await submit({ id: exercise.id, answer });
    if (!response) return;
    setResult(response);
    setAttempt((n) => n + 1);
    setLastError(response.passed ? null : response.feedback);
    onResult(response);
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void check();
        }}
      >
        {(exercise.type === "choice" || exercise.type === "concept") && (
          <ChoiceField
            name={`exercise-${exercise.id}`}
            choices={exercise.choices ?? []}
            code={exercise.type === "choice"}
            value={index}
            verdict={verdict}
            onChange={(next) => {
              edit();
              setIndex(next);
            }}
          />
        )}
        {exercise.type === "fill_blank" && (
          <FillBlankField
            code={exercise.starterCode ?? "___"}
            values={values}
            verdict={verdict}
            onChange={(next) => {
              edit();
              setValues(next);
            }}
          />
        )}
        {exercise.type === "predict_output" && (
          <OutputField
            code={exercise.starterCode ?? ""}
            value={output}
            verdict={verdict}
            onChange={(next) => {
              edit();
              setOutput(next);
            }}
          />
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div aria-live="polite" className="min-h-6 text-[15px]">
            {result?.passed && (
              <p className="flex items-center gap-2 font-medium text-success">
                <CheckMark className="size-5 shrink-0" />
                {result.feedback}
              </p>
            )}
            {result && !result.passed && (
              <p className="flex items-start gap-2 text-danger">
                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span>{result.feedback}</span>
              </p>
            )}
            {status === "error" && error && (
              <p role="alert" className="flex items-start gap-2 text-danger">
                <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
                {error.message}
              </p>
            )}
          </div>
          <div className="relative shrink-0">
            {result && result.xpAwarded > 0 && <XpGain key={attempt} amount={result.xpAwarded} />}
            <Button
              type="submit"
              size="lg"
              className="w-full sm:w-auto"
              disabled={!answer}
              state={status === "loading" ? "loading" : verdict === "passed" ? "success" : status === "error" ? "error" : "idle"}
            >
              {t.lesson.check[status === "loading" ? "loading" : verdict === "passed" ? "passed" : "idle"]}
            </Button>
          </div>
        </div>
      </form>
      <MentorActions
        {...mentor}
        answer={answerText(exercise, index, values, output)}
        error={lastError}
        canExplainCode={false}
        solved={exercise.solved}
      />
    </div>
  );
}
