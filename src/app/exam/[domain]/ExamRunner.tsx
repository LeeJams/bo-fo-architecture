"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Flag,
  Gauge,
  RotateCcw,
  Shuffle,
  Target,
  Trophy,
  X,
} from "lucide-react";
import type { Exam, ExamQuestion, ExamTier } from "@/content/exams";
import { DRAW, DRAW_TOTAL, TIER_META, drawQuestions } from "@/content/exams";
import { levelFor } from "@/content/exams/levels";
import { CATEGORIES } from "@/content/taxonomy";
import type { CategoryId } from "@/content/types";
import { useExamRecords } from "@/lib/exam-record";
import { useHydrated } from "@/lib/use-hydrated";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Resolved extends ExamQuestion {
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
  const [wrongOnly, setWrongOnly] = React.useState(false);
  /* 이번 응시에 뽑힌 문항. 시작을 누르는 순간 정해집니다 — 서버에서 뽑으면
     미리 만들어 두는 페이지에 그 스무 개가 박혀 모두에게 같게 나갑니다. */
  const [questions, setQuestions] = React.useState<Resolved[]>([]);
  const { records, save } = useExamRecords();
  const hydrated = useHydrated();

  /* 아직 뽑기 전에도 '20문항' 이라고 말할 수 있어야 합니다. */
  const total = questions.length || DRAW_TOTAL;
  const answeredCount = Object.keys(picked).length;
  const correctCount = questions.filter(
    (q, i) => picked[i] === q.answerIndex,
  ).length;
  const best = hydrated ? records[exam.domain] : undefined;

  const topRef = React.useRef<HTMLDivElement>(null);

  // 긴 지문을 읽은 뒤에도 다음 문항의 처음부터 읽고 키보드로 답할 수 있게 합니다.
  React.useEffect(() => {
    if (phase === "intro") return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: "instant" });
  }, [at, phase]);

  function start() {
    setQuestions(drawQuestions(pool));
    setPicked({});
    setAt(0);
    setWrongOnly(false);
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
    save(exam.domain, correctCount, total);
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

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          {(Object.keys(TIER_META) as ExamTier[]).map((t) => {
            const n = DRAW[t];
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

        <p className="mt-5 text-[0.9375rem] leading-relaxed">{exam.intro}</p>
        <details className="mt-3 text-sm leading-relaxed text-fg-muted">
          <summary className="w-fit font-medium text-accent">출제 범위와 등급 안내</summary>
          <p className="mt-2">{exam.caveat}</p>
        </details>
      </Card>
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

    /* 주제별 정답률. 티어가 '어떻게 묻는가'라면 이쪽은 '무엇을 묻는가'
       입니다. 두 축이 달라서, 같은 점수라도 부족한 곳이 서로 다릅니다. */
    const byCategory = Array.from(
      questions.reduce((map, q, i) => {
        const prev = map.get(q.archCategory) ?? { ok: 0, n: 0 };
        map.set(q.archCategory, {
          ok: prev.ok + (picked[i] === q.answerIndex ? 1 : 0),
          n: prev.n + 1,
        });
        return map;
      }, new Map<CategoryId, { ok: number; n: number }>()),
    )
      .map(([id, s]) => ({
        id,
        label: CATEGORIES.find((c) => c.id === id)?.short ?? id,
        ...s,
        rate: s.ok / s.n,
      }))
      .sort((a, b) => a.rate - b.rate || b.n - a.n);

    /* 한 줄 진단. 점수만 보여 주면 '그래서 뭘 해야 하지'가 남습니다.
       가장 낮은 티어가 무엇을 뜻하는지 말로 풀어 줍니다. */
    const tierRates = byTier
      .filter((t) => t.n > 0)
      .map((t) => ({ ...t, rate: t.ok / t.n }))
      .sort((a, b) => a.rate - b.rate);
    const spread = tierRates.length
      ? tierRates[tierRates.length - 1].rate - tierRates[0].rate
      : 0;
    const diagnosis =
      correctCount === total
        ? null
        : spread < 0.2
          ? {
              head: "세 유형의 정답률이 비슷합니다.",
              body: "틀린 문제를 하나 골라 어떤 조건이 바뀌면 다른 선택지도 가능할지 생각해 보세요.",
            }
          : tierRates[0].tier === "basics"
            ? {
                head: "이번에는 기본기 문항의 정답률이 가장 낮았습니다.",
                body: "각 문서의 ‘한눈에 이해하기’를 읽고 비슷한 두 개념의 차이를 한 문장으로 설명해 보세요.",
              }
            : tierRates[0].tier === "judgement"
              ? {
                  head: "이번에는 판단 문항의 정답률이 가장 낮았습니다.",
                  body: "‘적합한 상황과 과한 상황’에서 비용과 제약을 찾아 문제의 조건과 비교해 보세요.",
                }
              : {
                  head: "이번에는 함정 문항의 정답률이 가장 낮았습니다.",
                  body: "‘자주 하는 오해와 실수’를 읽고 어떤 조건에서 주장이 성립하는지 확인해 보세요.",
                };

    return (
      <div ref={topRef} tabIndex={-1} className="space-y-6 focus:outline-none">
        {/* 등급 ───────────────────────────────── */}
        {/* 등급의 색 이름이 그대로 카드의 tone 입니다 — 둘을 따로 두면
            등급을 하나 더할 때 한쪽만 고치게 됩니다. */}
        <Card tone={level.tone} className="overflow-hidden">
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
        </Card>

        {/* 무엇이 부족한가 ───────────────────────── */}
        {diagnosis ? (
          <Card padding="md">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
              <Gauge className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
              다음에 연습할 내용
            </p>
            <p className="text-[0.9375rem] font-semibold leading-relaxed">
              {diagnosis.head}
            </p>
            <p className="mt-1 max-w-[44rem] text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {diagnosis.body}
            </p>

            <p className="mb-2 mt-4 text-[0.8125rem] font-semibold text-[var(--fg-muted)]">
              주제별 정답률
            </p>
            <ul className="space-y-2">
              {byCategory.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <span className="w-[4.5rem] shrink-0 truncate text-[0.8125rem] text-[var(--fg-muted)] sm:w-24">
                    {c.label}
                  </span>
                  {/* 막대는 보조 표현입니다. 옆의 숫자가 같은 내용을 글자로 말합니다. */}
                  <span
                    className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                    role="img"
                    aria-label={`${c.label} ${c.n}문항 중 ${c.ok}문항 정답`}
                  >
                    <span
                      className={cn(
                        "block h-full rounded-full",
                        c.rate >= 0.8
                          ? "bg-[var(--good)]"
                          : c.rate >= 0.5
                            ? "bg-[var(--warn)]"
                            : "bg-[var(--bad)]",
                      )}
                      style={{ width: `${Math.round(c.rate * 100)}%` }}
                    />
                  </span>
                  <span className="w-9 shrink-0 text-right font-mono text-[0.8125rem] tabular-nums text-[var(--fg-muted)]">
                    {c.ok}/{c.n}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {/* 다음에 볼 곳 ─────────────────────────── */}
        {weakSpots.length > 0 ? (
          <Card padding="md">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
              <Target className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
              먼저 다시 볼 페이지
            </p>
            <p className="mb-3 text-[0.875rem] text-[var(--fg-muted)]">
              오답이 많은 주제부터 정리했습니다.
            </p>
            <ul className="flex flex-wrap gap-2">
              {weakSpots.map(([slug, s]) => (
                <li key={slug}>
                  <Chip asChild>
                    <Link href={s.href}>
                      {s.title}
                      {s.n > 1 ? (
                        <span className="tabular-nums text-[var(--bad)]">
                          {s.n}문항
                        </span>
                      ) : null}
                      <ArrowRight aria-hidden />
                    </Link>
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Card asChild tone="good" className="px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--good)]">
              <Flag className="size-4 shrink-0" aria-hidden />
              전부 맞혔습니다. 다시 볼 페이지가 없습니다.
            </p>
          </Card>
        )}

        {/* 문항별 복기 ──────────────────────────── */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight">문항별 해설</h2>
            {wrong.length > 0 && (
              <Button
                variant={wrongOnly ? "primary" : "outline"}
                aria-pressed={wrongOnly}
                onClick={() => setWrongOnly(!wrongOnly)}
              >
                {wrongOnly && <Check aria-hidden />}오답만 보기 · {wrong.length}개
              </Button>
            )}
          </div>
          {questions.map((q, i) => {
            const mine = picked[i];
            const ok = mine === q.answerIndex;
            if (wrongOnly && ok) return null;
            const fellForTrap = q.trap && mine === q.trap.index;

            return (
              <Card
                key={q.id}
                padding="md"
                className={cn(!ok && "border-[var(--bad-border)]")}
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
                          : "다른 선택지가 적합하지 않은 이유"}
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
              </Card>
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
    <Card padding="smUp">
      {/* 진행 상황 */}
      <div ref={topRef} tabIndex={-1} className="mb-5 focus:outline-none">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-lg font-bold tabular-nums text-accent">
            {at + 1} <span className="text-sm font-medium text-fg-subtle">/ {total}</span>
          </span>
          <span
            className="text-xs tabular-nums text-[var(--fg-subtle)]"
            aria-live="polite"
            role="status"
          >
            응답 {answeredCount}개 · 남은 문항 {total - answeredCount}개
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
      <fieldset aria-labelledby="exam-question">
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

        <p id="exam-question" className="mb-4 text-base font-semibold leading-relaxed">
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
                  onChange={() => {
                    setConfirming(false);
                    setPicked((p) => ({ ...p, [at]: oi }));
                  }}
                  className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                />
                <span className="flex-1">{o}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 이동 */}
      {confirming ? (
        <Callout tone="warn" className="mt-5">
          <p role="alert">
            응답하지 않은 {total - answeredCount}문항은 오답으로 처리됩니다. 그대로
            제출할까요?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() =>
                moveTo(questions.findIndex((_, i) => picked[i] === undefined))
              }
            >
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
                  aria-label={`${i + 1}번 문항${done ? " · 응답함" : " · 아직 응답하지 않음"}`}
                  className={cn(
                    "h-10 w-full rounded-[var(--radius)] border text-sm font-medium tabular-nums transition-colors",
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
    </Card>
  );
}
