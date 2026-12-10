"use client";

import * as React from "react";
import { ArrowDown, Check, RotateCcw, X } from "lucide-react";
import type { QuizItem } from "@/content/types";
import { cn } from "@/lib/utils";

export function Quiz({ items }: { items: QuizItem[] }) {
  const [answers, setAnswers] = React.useState<Record<number, number | null>>({});
  const answeredCount = Object.values(answers).filter((v) => v !== null && v !== undefined).length;
  const correctCount = items.filter((item, i) => answers[i] === item.answerIndex).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3">
        <p className="text-sm text-[var(--fg-muted)]">
          {answeredCount === 0
            ? `문제 ${items.length}개 · 흐름과 설계 판단을 묻습니다.`
            : `${answeredCount}/${items.length} 문항 응답 · 정답 ${correctCount}개`}
        </p>
        {answeredCount > 0 ? (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--fg)]"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            다시 풀기
          </button>
        ) : null}
      </div>

      {items.map((item, qi) => {
        const picked = answers[qi];
        const answered = picked !== null && picked !== undefined;
        const isCorrect = picked === item.answerIndex;

        return (
          <div
            key={qi}
            className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
          >
            <fieldset>
              <legend className="mb-4 text-sm font-semibold leading-relaxed">
                <span className="mr-2 text-[var(--accent)]">Q{qi + 1}.</span>
                {item.question}
              </legend>

              <div className="space-y-2">
                {item.options.map((option, oi) => {
                  const chosen = picked === oi;
                  const showAsAnswer = answered && oi === item.answerIndex;
                  const showAsWrong = answered && chosen && !isCorrect;

                  return (
                    <label
                      key={oi}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border p-3 text-sm leading-relaxed transition-colors",
                        showAsAnswer
                          ? "border-[var(--good-border)] bg-[var(--good-subtle)]"
                          : showAsWrong
                            ? "border-[var(--bad-border)] bg-[var(--bad-subtle)]"
                            : chosen
                              ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                              : "border-[var(--border)] hover:bg-[var(--bg-subtle)]",
                      )}
                    >
                      <input
                        type="radio"
                        name={`quiz-${qi}`}
                        checked={chosen}
                        onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                        className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                      />
                      <span className="flex-1">{option}</span>
                      {/* status is given by an icon and text, not colour alone */}
                      {showAsAnswer ? (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--good)]">
                          <Check className="size-3.5" aria-hidden />
                          정답
                        </span>
                      ) : showAsWrong ? (
                        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--bad)]">
                          <X className="size-3.5" aria-hidden />
                          오답
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {answered ? (
              <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                <p className="mb-1.5 text-xs font-semibold text-[var(--fg-muted)]">해설</p>
                <p className="text-sm leading-relaxed">{item.explanation}</p>
                <a
                  href={`#${item.sectionAnchor}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                >
                  <ArrowDown className="size-3.5 rotate-[-45deg]" aria-hidden />
                  본문으로 이동 · {item.sectionLabel}
                </a>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
