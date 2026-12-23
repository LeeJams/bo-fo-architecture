"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  Bookmark,
  ArrowUpRight,
  Shuffle,
  Trophy,
} from "lucide-react";
import type { Exam, ExamQuestion, ExamTier } from "@/content/exams";
import { DRAW, DRAW_TOTAL, TIER_META, drawQuestions } from "@/content/exams";
import { levelFor } from "@/content/exams/levels";
import type { CategoryId } from "@/content/types";
import { useExamRecords } from "@/lib/exam-record";
import { useHydrated } from "@/lib/use-hydrated";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ExamResults } from "./ExamResults";
import styles from "../exam.module.css";

export interface Resolved extends ExamQuestion {
  criterion: string;
  term?: { id: string; label: string };
  /** 이 문항이 묻는 아키텍처의 제목과 주소. 틀렸을 때 돌아갈 곳입니다. */
  archTitle: string;
  archHref: string;
  /** 주제별 약점을 집계하는 축입니다. 티어와는 다른 축입니다. */
  archCategory: CategoryId;
}

type Phase = "intro" | "running" | "result";

export function ExamRunner({
  exam,
  pool,
}: {
  exam: Pick<Exam, "domain" | "title" | "intro" | "caveat">;
  /* 묶음 전체입니다. 이 중에서 20문항을 뽑습니다. */
  pool: Resolved[];
}) {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [picked, setPicked] = React.useState<Record<number, number>>({});
  const [at, setAt] = React.useState(0);
  const [confirming, setConfirming] = React.useState(false);
  const [marked, setMarked] = React.useState<string[]>([]);
  // A practice round keeps the original result intact and never changes exam records.
  const [original, setOriginal] = React.useState<{
    questions: Resolved[];
    picked: Record<number, number>;
    marked: string[];
  } | null>(null);
  /* 이번 응시에 뽑힌 문항. 시작을 누르는 순간 정해집니다 — 서버에서 뽑으면
     미리 만들어 두는 페이지에 그 스무 개가 박혀 모두에게 같게 나갑니다. */
  const [questions, setQuestions] = React.useState<Resolved[]>([]);
  const { records, save } = useExamRecords();
  const hydrated = useHydrated();

  /* 아직 뽑기 전에도 '20문항' 이라고 말할 수 있어야 합니다. */
  const total = questions.length || DRAW_TOTAL;
  const answeredCount = Object.keys(picked).length;
  const correctCount = questions.filter((q, i) => picked[i] === q.answerIndex).length;
  const best = hydrated ? records[exam.domain] : undefined;

  const topRef = React.useRef<HTMLDivElement>(null);

  // 긴 지문을 읽은 뒤에도 다음 문항의 처음부터 읽고 키보드로 답할 수 있게 합니다.
  React.useEffect(() => {
    if (phase === "intro") return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: "instant" });
  }, [at, phase, questions]);

  function start() {
    setOriginal(null);
    begin(drawQuestions(pool));
  }

  function retry() {
    if (!original) setOriginal({ questions, picked, marked });
    begin(questions.filter((q, i) => picked[i] !== q.answerIndex));
  }

  function restore() {
    if (!original) return;
    setQuestions(original.questions);
    setPicked(original.picked);
    setMarked(original.marked);
    setOriginal(null);
    setPhase("result");
  }

  function begin(items: Resolved[]) {
    setQuestions(items);
    setPicked({});
    setAt(0);
    setMarked([]);
    setConfirming(false);
    setPhase("running");
  }

  function moveTo(index: number) {
    setConfirming(false);
    setAt(index);
    if (index === at) {
      topRef.current?.focus({ preventScroll: true });
      topRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }

  function submit() {
    if (!original) save(exam.domain, correctCount, total);
    setPhase("result");
  }

  /* ── 시작 전 ────────────────────────────────────────── */
  if (phase === "intro") {
    return (
      <Card padding="mdUp">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="text-xl font-bold">총 {total}문항</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-fg-muted">
              <Shuffle className="size-4" aria-hidden />
              응시할 때마다 {pool.length}문항 중 무작위로 출제합니다.
            </p>
          </div>
          <Button variant="primary" onClick={start} className="max-sm:w-full">
            {best ? "다시 응시하기" : "시험 시작하기"}
            <ArrowRight aria-hidden />
          </Button>
        </div>

        <dl className={styles.distribution}>
          {(Object.keys(TIER_META) as ExamTier[]).map((t) => (
            <div key={t} data-tier={t}>
              <dt>
                {TIER_META[t].label} <span>{DRAW[t]}문항</span>
              </dt>
              <dd>{TIER_META[t].blurb}</dd>
            </div>
          ))}
        </dl>

        {best ? (
          <p className="mt-5 flex flex-wrap items-center gap-2 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-4 py-3 text-sm">
            <Trophy className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
            <span className="font-semibold text-[var(--accent)]">
              최고 기록 {best.correct}/{best.total}
            </span>
            <span className="text-[var(--fg-muted)]">
              · {levelFor(best.correct, best.total).grade}{" "}
              {levelFor(best.correct, best.total).title} · {best.attempts}회 응시
            </span>
          </p>
        ) : null}

        <p className="mt-5 text-[0.9375rem] leading-relaxed">{exam.intro}</p>
        <p className="mt-3 flex items-start gap-2 text-sm text-fg-muted">
          <Bookmark aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
          헷갈리는 문제는 표시해 두세요. 제출 전에 다시 확인하거나 채점 후 해설만 모아 볼 수
          있습니다.
        </p>
        <details className="mt-3 text-sm leading-relaxed text-fg-muted">
          <summary className="w-fit font-medium text-accent">출제 범위와 등급 안내</summary>
          <p className="mt-2">{exam.caveat}</p>
        </details>
      </Card>
    );
  }

  if (phase === "result") {
    return (
      <div tabIndex={-1} ref={topRef} className="focus:outline-none">
        <ExamResults
          key={original ? "practice" : "exam"}
          title={exam.title}
          questions={questions}
          picked={picked}
          marked={marked}
          onRetry={retry}
          onStart={start}
          onRestore={original ? restore : undefined}
        />
      </div>
    );
  }

  const q = questions[at];
  const mine = picked[at];
  const last = at === total - 1;
  const flagged = marked.includes(q.id);
  const unanswered = total - answeredCount;
  const nextMissing = questions.findIndex((_, i) => picked[i] === undefined);
  const nextMarked = questions.findIndex((item, i) => i > at && marked.includes(item.id));
  function jumpMarked() {
    moveTo(nextMarked >= 0 ? nextMarked : questions.findIndex((item) => marked.includes(item.id)));
  }

  return (
    <Card padding="smUp">
      <div ref={topRef} tabIndex={-1} className="mb-5 focus:outline-none">
        {original && (
          <div className={styles.practice}>
            <span>오답 연습 · 시험 기록에 반영되지 않습니다.</span>
            <button type="button" onClick={restore}>
              시험 결과로 돌아가기
            </button>
          </div>
        )}
        <div className={styles.questionHead}>
          <div className={styles.progressHeading}>
            <strong>
              {at + 1}
              <span> / {total}</span>
            </strong>
            <Badge tone={TIER_META[q.tier].tone}>{TIER_META[q.tier].label}</Badge>
          </div>
          <button
            type="button"
            className={styles.mark}
            aria-pressed={flagged}
            aria-label="나중에 다시 볼 문항 표시"
            onClick={() =>
              setMarked((prev) => (flagged ? prev.filter((id) => id !== q.id) : [...prev, q.id]))
            }
          >
            <Bookmark size={16} fill={flagged ? "currentColor" : "none"} aria-hidden />
            {flagged ? "표시됨" : "다시 보기 표시"}
          </button>
        </div>
        <div
          className={styles.progress}
          role="progressbar"
          aria-label="응답한 문항 수"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answeredCount}
        >
          {questions.map((item, i) => (
            <span key={item.id} data-done={picked[i] !== undefined} data-current={i === at} />
          ))}
        </div>
        <p role="status" className={styles.count}>
          응답 {answeredCount}개 · 미응답 {unanswered}개 · 표시 {marked.length}개
        </p>
      </div>
      <fieldset
        aria-labelledby="exam-question"
        aria-describedby={q.situation ? "exam-situation" : undefined}
        className="min-w-0"
      >
        {q.situation && (
          <div className={styles.situation} id="exam-situation">
            <strong>상황</strong>
            <p>{q.situation}</p>
          </div>
        )}
        <p id="exam-question" className={styles.question}>
          {q.question}
        </p>
        <div className="space-y-2.5">
          {q.options.map((option, oi) => (
            <label key={oi} className={styles.option} data-picked={mine === oi}>
              <input
                className="sr-only"
                type="radio"
                name={`q-${at}`}
                checked={mine === oi}
                onChange={() => {
                  setConfirming(false);
                  setPicked((prev) => ({ ...prev, [at]: oi }));
                }}
              />
              <span className={styles.choice}>{oi + 1}</span>
              <span>{option}</span>
              {mine === oi && <Check className={styles.check} size={18} aria-hidden />}
            </label>
          ))}
        </div>
      </fieldset>
      {/* 이동 */}
      {confirming ? (
        <Callout tone="warn" className="mt-5">
          <p role="alert">
            응답하지 않은 {total - answeredCount}문항은 오답으로 처리됩니다. 그대로 제출할까요?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => moveTo(nextMissing)}>
              미응답 문항으로
            </Button>
            <Button onClick={submit}>그대로 제출</Button>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              취소
            </Button>
          </div>
        </Callout>
      ) : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5">
          <Button variant="secondary" onClick={() => moveTo(at - 1)} disabled={at === 0}>
            <ArrowLeft aria-hidden />
            이전
          </Button>

          {last || answeredCount === total ? (
            <Button
              variant="primary"
              onClick={() => (answeredCount < total ? setConfirming(true) : submit())}
            >
              <Flag aria-hidden />
              제출하기
            </Button>
          ) : null}
          {!last && (
            <Button
              variant={answeredCount === total ? "secondary" : "primary"}
              onClick={() => moveTo(at + 1)}
            >
              다음
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      )}

      {/* 문항 바로가기 — 건너뛴 문항을 찾아 돌아가는 용도입니다. */}
      <nav aria-label="문항 바로가기" className="mt-5">
        <div className={styles.jumps}>
          <h3>문항 바로가기</h3>
          {unanswered > 0 && (
            <button type="button" onClick={() => moveTo(nextMissing)}>
              미응답 {unanswered}
              <ArrowUpRight size={14} aria-hidden />
            </button>
          )}
          {marked.length > 0 && (
            <button type="button" onClick={jumpMarked}>
              표시 {marked.length}
              <ArrowUpRight size={14} aria-hidden />
            </button>
          )}
        </div>
        <ul className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {questions.map((item, i) => {
            const done = picked[i] !== undefined;
            const here = i === at;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => moveTo(i)}
                  aria-current={here ? "true" : undefined}
                  aria-label={`${i + 1}번 문항${done ? " · 응답함" : " · 아직 응답하지 않음"}${marked.includes(item.id) ? " · 표시됨" : ""}`}
                  className={cn(
                    "relative h-10 w-full rounded-[var(--radius)] border text-sm font-medium tabular-nums transition-colors",
                    here
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : done
                        ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--fg-subtle)] hover:border-[var(--border-strong)]",
                  )}
                >
                  {i + 1}
                  {marked.includes(item.id) && (
                    <Bookmark fill="currentColor" className={styles.pin} aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {answeredCount < total ? (
          <p className="mt-2 text-xs text-[var(--fg-subtle)]">
            번호를 눌러 이동하세요. 미응답 문항은 오답으로 처리됩니다.
          </p>
        ) : null}
      </nav>
    </Card>
  );
}
