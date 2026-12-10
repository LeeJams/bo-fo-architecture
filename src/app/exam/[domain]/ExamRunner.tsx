"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Flag,
  RotateCcw,
  Target,
  Trophy,
  X,
} from "lucide-react";
import type { Exam, ExamQuestion, ExamTier } from "@/content/exams";
import { TIER_META } from "@/content/exams";
import { levelFor } from "@/content/exams/levels";
import { useExamRecords } from "@/lib/exam-record";
import { useHydrated } from "@/lib/use-hydrated";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Resolved extends ExamQuestion {
  /** 이 문항이 묻는 아키텍처의 제목과 주소. 틀렸을 때 돌아갈 곳입니다. */
  archTitle: string;
  archHref: string;
}

type Phase = "intro" | "running" | "result";

export function ExamRunner({
  exam,
  questions,
}: {
  exam: Exam;
  questions: Resolved[];
}) {
  const [phase, setPhase] = React.useState<Phase>("intro");
  const [picked, setPicked] = React.useState<Record<number, number>>({});
  const [at, setAt] = React.useState(0);
  const { records, save } = useExamRecords();
  const hydrated = useHydrated();

  const total = questions.length;
  const answeredCount = Object.keys(picked).length;
  const correctCount = questions.filter(
    (q, i) => picked[i] === q.answerIndex,
  ).length;
  const best = hydrated ? records[exam.domain] : undefined;

  const resultRef = React.useRef<HTMLDivElement | null>(null);

  function start() {
    setPicked({});
    setAt(0);
    setPhase("running");
  }

  function submit() {
    save(exam.domain, correctCount, total);
    setPhase("result");
    // 결과는 화면 맨 위부터 읽어야 하므로 스크롤을 올려 둡니다.
    window.requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ block: "start" }),
    );
  }

  /* ── 시작 전 ────────────────────────────────────────── */
  if (phase === "intro") {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <p className="text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          {exam.intro}
        </p>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          {(Object.keys(TIER_META) as ExamTier[]).map((t) => {
            const n = questions.filter((q) => q.tier === t).length;
            const meta = TIER_META[t];
            return (
              <div
                key={t}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5"
              >
                <dt className="mb-1.5 flex items-center gap-2">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  <span className="text-xs tabular-nums text-[var(--fg-subtle)]">
                    {n}문항
                  </span>
                </dt>
                <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {meta.blurb}
                </dd>
              </div>
            );
          })}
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

        <p className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          {exam.caveat}
        </p>

        <div className="mt-6">
          <Button variant="primary" onClick={start}>
            <Target aria-hidden />
            {best ? "다시 응시하기" : "시험 시작하기"} · {total}문항
          </Button>
        </div>
      </div>
    );
  }

  /* ── 결과 ──────────────────────────────────────────── */
  if (phase === "result") {
    const level = levelFor(correctCount, total);
    const wrong = questions
      .map((q, i) => ({ q, i }))
      .filter(({ q, i }) => picked[i] !== q.answerIndex);

    const byTier = (Object.keys(TIER_META) as ExamTier[]).map((t) => {
      const items = questions.filter((q) => q.tier === t);
      const ok = items.filter(
        (q) => picked[questions.indexOf(q)] === q.answerIndex,
      ).length;
      return { tier: t, ok, n: items.length };
    });

    /* 틀린 문항이 어느 아키텍처에 몰려 있는가 — 어디로 돌아갈지 알려 줍니다. */
    const weakSpots = Array.from(
      wrong.reduce((map, { q }) => {
        const prev = map.get(q.slug);
        map.set(q.slug, {
          title: q.archTitle,
          href: q.archHref,
          n: (prev?.n ?? 0) + 1,
        });
        return map;
      }, new Map<string, { title: string; href: string; n: number }>()),
    ).sort((a, b) => b[1].n - a[1].n);

    return (
      <div ref={resultRef} className="scroll-mt-20 space-y-6">
        {/* 등급 ───────────────────────────────── */}
        <div
          className={cn(
            "overflow-hidden rounded-[var(--radius-lg)] border",
            level.tone === "good" && "border-[var(--good-border)] bg-[var(--good-subtle)]",
            level.tone === "accent" && "border-[var(--accent-border)] bg-[var(--accent-subtle)]",
            level.tone === "info" && "border-[var(--info-border)] bg-[var(--info-subtle)]",
            level.tone === "warn" && "border-[var(--warn-border)] bg-[var(--warn-subtle)]",
            level.tone === "bad" && "border-[var(--bad-border)] bg-[var(--bad-subtle)]",
          )}
        >
          <div className="p-6 sm:p-8">
            <p className="text-sm font-semibold text-[var(--fg-muted)]">
              {exam.title} 결과
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <span
                className={cn(
                  "font-mono text-6xl font-bold leading-none tracking-tight sm:text-7xl",
                  level.tone === "good" && "text-[var(--good)]",
                  level.tone === "accent" && "text-[var(--accent)]",
                  level.tone === "info" && "text-[var(--info)]",
                  level.tone === "warn" && "text-[var(--warn)]",
                  level.tone === "bad" && "text-[var(--bad)]",
                )}
              >
                {level.grade}
              </span>
              <span className="min-w-0">
                <span className="block text-2xl font-bold tracking-tight sm:text-3xl">
                  {level.title}
                </span>
                <span className="mt-1 block text-sm tabular-nums text-[var(--fg-muted)]">
                  {total}문항 중{" "}
                  <span className="font-semibold text-[var(--fg)]">
                    {correctCount}문항
                  </span>{" "}
                  정답 · {Math.round((correctCount / total) * 100)}점
                </span>
              </span>
            </div>

            <p className="mt-4 max-w-[44rem] text-[0.9375rem] font-medium leading-relaxed">
              {level.taunt}
            </p>
            <p className="mt-2 max-w-[44rem] text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {level.nextMove}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] bg-[var(--bg-elevated)] px-6 py-4">
            {byTier.map(({ tier, ok, n }) => (
              <span key={tier} className="flex items-center gap-2 text-sm">
                <Badge tone={TIER_META[tier].tone}>{TIER_META[tier].label}</Badge>
                <span className="tabular-nums text-[var(--fg-muted)]">
                  {ok}/{n}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* 다음에 볼 곳 ─────────────────────────── */}
        {weakSpots.length > 0 ? (
          <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
              <Target className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
              먼저 다시 볼 페이지
            </p>
            <p className="mb-3 text-[0.875rem] text-[var(--fg-muted)]">
              틀린 문항이 걸린 아키텍처입니다. 많이 틀린 순서로 두었습니다.
            </p>
            <ul className="flex flex-wrap gap-2">
              {weakSpots.map(([slug, s]) => (
                <li key={slug}>
                  <Link
                    href={s.href}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-[0.875rem] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                  >
                    {s.title}
                    {s.n > 1 ? (
                      <span className="tabular-nums text-[var(--bad)]">
                        {s.n}문항
                      </span>
                    ) : null}
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--good-border)] bg-[var(--good-subtle)] px-5 py-4 text-sm font-semibold text-[var(--good)]">
            <Flag className="size-4 shrink-0" aria-hidden />
            전부 맞혔습니다. 다시 볼 페이지가 없습니다.
          </p>
        )}

        {/* 문항별 복기 ──────────────────────────── */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight">문항별 복기</h2>
          {questions.map((q, i) => {
            const mine = picked[i];
            const ok = mine === q.answerIndex;
            const fellForTrap = q.trap && mine === q.trap.index;

            return (
              <div
                key={q.id}
                className={cn(
                  "rounded-[var(--radius-lg)] border bg-[var(--bg-elevated)] p-5",
                  ok
                    ? "border-[var(--border)]"
                    : "border-[var(--bad-border)]",
                )}
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[var(--fg-subtle)]">
                    {i + 1}/{total}
                  </span>
                  <Badge tone={TIER_META[q.tier].tone}>
                    {TIER_META[q.tier].label}
                  </Badge>
                  {/* 색만으로 구분하지 않도록 아이콘과 글자를 함께 둡니다. */}
                  {ok ? (
                    <Badge tone="good">
                      <Check aria-hidden />
                      정답
                    </Badge>
                  ) : (
                    <Badge tone="bad">
                      <X aria-hidden />
                      {mine === undefined ? "응답 없음" : "오답"}
                    </Badge>
                  )}
                </div>

                {q.situation ? (
                  <p className="mb-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {q.situation}
                  </p>
                ) : null}
                <p className="mb-3 text-[0.9375rem] font-semibold leading-relaxed">
                  {q.question}
                </p>

                <ul className="mb-4 space-y-1.5">
                  {q.options.map((o, oi) => {
                    const isAnswer = oi === q.answerIndex;
                    const isMine = oi === mine;
                    return (
                      <li
                        key={oi}
                        className={cn(
                          "flex items-start gap-2 rounded-[var(--radius)] border p-2.5 text-[0.875rem] leading-relaxed",
                          isAnswer
                            ? "border-[var(--good-border)] bg-[var(--good-subtle)]"
                            : isMine
                              ? "border-[var(--bad-border)] bg-[var(--bad-subtle)]"
                              : "border-transparent text-[var(--fg-muted)]",
                        )}
                      >
                        <span className="flex-1">{o}</span>
                        {isAnswer ? (
                          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--good)]">
                            <Check className="size-3.5" aria-hidden />
                            정답
                          </span>
                        ) : isMine ? (
                          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--bad)]">
                            <X className="size-3.5" aria-hidden />내 답
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>

                <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                  <p className="mb-1.5 text-xs font-semibold text-[var(--fg-muted)]">
                    해설
                  </p>
                  <p className="text-[0.875rem] leading-relaxed">
                    {q.explanation}
                  </p>

                  {q.trap && !ok ? (
                    <div className="mt-3 border-t border-[var(--border)] pt-3">
                      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn)]">
                        <CircleAlert className="size-3.5 shrink-0" aria-hidden />
                        {fellForTrap
                          ? "많이들 고르는 답입니다 — 왜 아닌가"
                          : "가장 많이 고르는 오답 — 왜 아닌가"}
                      </p>
                      <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {q.trap.why}
                      </p>
                    </div>
                  ) : null}

                  <Link
                    href={q.archHref}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    {q.archTitle} 다시 보기
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={start}>
            <RotateCcw aria-hidden />
            다시 응시하기
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/paths">학습 경로로 가기</Link>
          </Button>
        </div>
      </div>
    );
  }

  /* ── 풀이 중 ───────────────────────────────────────── */
  const q = questions[at];
  const mine = picked[at];
  const last = at === total - 1;

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6">
      {/* 진행 상황 */}
      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {at + 1} / {total}
          </span>
          <span
            className="text-xs tabular-nums text-[var(--fg-subtle)]"
            aria-live="polite"
            role="status"
          >
            {answeredCount}문항 응답함 · 남은 문항 {total - answeredCount}개
          </span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-inset)]"
          role="progressbar"
          aria-valuenow={answeredCount}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label="응답한 문항 수"
        >
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width]"
            style={{ width: `${(answeredCount / total) * 100}%` }}
          />
        </div>
      </div>

      {/* 문항 */}
      <fieldset>
        <legend className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone={TIER_META[q.tier].tone}>{TIER_META[q.tier].label}</Badge>
          {mine !== undefined ? (
            <Badge tone="neutral">
              <Check aria-hidden />
              응답함
            </Badge>
          ) : null}
        </legend>

        {q.situation ? (
          <p className="mb-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
            {q.situation}
          </p>
        ) : null}

        <p className="mb-4 text-base font-semibold leading-relaxed">
          {q.question}
        </p>

        <div className="space-y-2">
          {q.options.map((o, oi) => {
            const chosen = mine === oi;
            return (
              <label
                key={oi}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-[var(--radius)] border p-3.5 text-[0.9375rem] leading-relaxed transition-colors",
                  chosen
                    ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                    : "border-[var(--border)] hover:bg-[var(--bg-subtle)]",
                )}
              >
                <input
                  type="radio"
                  name={`q-${at}`}
                  checked={chosen}
                  onChange={() => setPicked((p) => ({ ...p, [at]: oi }))}
                  className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                />
                <span className="flex-1">{o}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 이동 */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
        <Button
          variant="secondary"
          onClick={() => setAt((i) => Math.max(0, i - 1))}
          disabled={at === 0}
        >
          <ArrowLeft aria-hidden />
          이전
        </Button>

        {last ? (
          <Button variant="primary" onClick={submit}>
            <Flag aria-hidden />
            제출하고 등급 보기
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={() => setAt((i) => Math.min(total - 1, i + 1))}
          >
            다음
            <ArrowRight aria-hidden />
          </Button>
        )}
      </div>

      {/* 문항 바로가기 — 건너뛴 문항을 찾아 돌아가는 용도입니다. */}
      <nav aria-label="문항 바로가기" className="mt-5">
        <ul className="flex flex-wrap gap-1.5">
          {questions.map((item, i) => {
            const done = picked[i] !== undefined;
            const here = i === at;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setAt(i)}
                  aria-current={here ? "true" : undefined}
                  aria-label={`${i + 1}번 문항${done ? " · 응답함" : " · 아직 응답하지 않음"}`}
                  className={cn(
                    "size-8 rounded-[var(--radius)] border text-xs font-medium tabular-nums transition-colors",
                    here
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : done
                        ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--fg-subtle)] hover:border-[var(--border-strong)]",
                  )}
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ul>
        {answeredCount < total ? (
          <p className="mt-2 text-xs text-[var(--fg-subtle)]">
            응답하지 않은 문항은 오답으로 처리됩니다. 번호를 눌러 돌아갈 수
            있습니다.
          </p>
        ) : null}
      </nav>
    </div>
  );
}
