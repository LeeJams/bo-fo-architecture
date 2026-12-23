"use client";
import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  CircleAlert,
  Network,
  RotateCcw,
  X,
} from "lucide-react";
import { TIER_META, type ExamTier } from "@/content/exams";
import { levelFor } from "@/content/exams/levels";
import { CATEGORIES } from "@/content/taxonomy";
import type { CategoryId } from "@/content/types";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Resolved } from "./ExamRunner";
import styles from "../exam.module.css";

type Filter = "all" | "wrong" | "marked";
interface ResultsProps {
  title: string;
  questions: Resolved[];
  picked: Record<number, number>;
  marked: string[];
  onRetry: () => void;
  onRestore?: () => void;
  onStart: () => void;
}

export function ExamResults({
  title,
  questions,
  picked,
  marked,
  onRetry,
  onRestore,
  onStart,
}: ResultsProps) {
  const [filter, setFilter] = React.useState<Filter>("all");
  const review = React.useRef<HTMLDivElement>(null);
  const total = questions.length;
  const correctCount = questions.filter((q, i) => q.answerIndex === picked[i]).length;
  const score = Math.round((100 * correctCount) / total);
  const skipped = total - Object.keys(picked).length;
  const level = levelFor(correctCount, total);
  const wrong = questions
    .map((q, i) => ({ q, i }))
    .filter(({ q, i }) => picked[i] !== q.answerIndex);

  const byTier = (Object.keys(TIER_META) as ExamTier[]).map((t) => {
    const items = questions.filter((q) => q.tier === t);
    const ok = items.filter((q) => picked[questions.indexOf(q)] === q.answerIndex).length;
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
  const spread = tierRates.length ? tierRates[tierRates.length - 1].rate - tierRates[0].rate : 0;
  const diagnosis =
    onRestore || correctCount === total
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

  const visible = questions
    .map((q, i) => ({ q, i }))
    .filter(
      ({ q, i }) =>
        filter === "all" ||
        (filter === "wrong" ? picked[i] !== q.answerIndex : marked.includes(q.id)),
    );
  const first = visible.find(({ q, i }) => picked[i] !== q.answerIndex) ?? visible[0];
  const filters: [Filter, string, number][] = [
    ["all", "전체", total],
    ["wrong", "오답", wrong.length],
    ["marked", "표시", marked.length],
  ];

  return (
    <div className="space-y-5">
      <Card padding="mdUp">
        <div className={styles.summary}>
          <div className={styles.score} style={{ "--score": score + "%" } as React.CSSProperties}>
            <span>
              {score}
              <small>점</small>
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-fg-muted">
              {onRestore ? "오답 연습 결과" : title + " 결과"}
            </p>
            <h2>
              {onRestore ? (
                wrong.length ? (
                  "다시 확인할 문제 " + wrong.length + "개"
                ) : (
                  "모두 맞혔습니다"
                )
              ) : (
                <>
                  <span style={{ color: "var(--" + level.tone + ")" }}>{level.grade}</span>{" "}
                  {level.title}
                </>
              )}
            </h2>
            <p className="text-sm text-fg-muted">
              <strong className="text-fg">
                {total}문항 중 {correctCount}문항 정답
              </strong>{" "}
              · 오답 {wrong.length}개{skipped > 0 && " (미응답 " + skipped + "개 포함)"}
            </p>
          </div>
        </div>
        <div className={styles.tierStats}>
          {byTier
            .filter((t) => t.n > 0)
            .map(({ tier, ok, n }) => (
              <div key={tier} data-tier={tier}>
                <div>
                  <span>{TIER_META[tier].label}</span>
                  <strong>
                    {ok}/{n}
                  </strong>
                </div>
                <div className={styles.track}>
                  <span style={{ width: (100 * ok) / n + "%" }} />
                </div>
              </div>
            ))}
        </div>
        <div className={styles.actions}>
          {wrong.length > 0 && (
            <Button variant="primary" onClick={onRetry}>
              <RotateCcw aria-hidden />
              오답 {wrong.length}개 다시 풀기
            </Button>
          )}
          <Button
            variant={wrong.length ? "outline" : "primary"}
            onClick={() => {
              review.current?.focus({ preventScroll: true });
              review.current?.scrollIntoView({ behavior: "instant" });
            }}
          >
            문항별 해설 보기
          </Button>
          {onRestore && <Button onClick={onRestore}>시험 결과로 돌아가기</Button>}
        </div>
        {wrong.length > 0 && (
          <p className="mt-2.5 text-xs leading-relaxed text-fg-muted">
            오답 연습은 최고 기록과 응시 횟수에 반영되지 않습니다.
          </p>
        )}
      </Card>

      {!onRestore && (
        <Card padding="md">
          <h3 className="font-semibold">{diagnosis?.head ?? "전부 맞혔습니다."}</h3>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">
            {diagnosis?.body ?? level.taunt}
          </p>
          <details className={styles.analysis}>
            <summary>
              주제별 정답률과 복습 가이드
              <ChevronDown size={17} aria-hidden />
            </summary>
            <ul className="space-y-2.5">
              {byCategory.map((c) => (
                <li key={c.id} className={styles.category}>
                  <span>{c.label}</span>
                  <div className={styles.track} aria-hidden>
                    <span
                      style={{
                        width: 100 * c.rate + "%",
                        background:
                          c.rate >= 0.8
                            ? "var(--good)"
                            : c.rate >= 0.5
                              ? "var(--warn)"
                              : "var(--bad)",
                      }}
                    />
                  </div>
                  <span>
                    {c.ok}/{c.n}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed">{level.nextMove}</p>
            {weakSpots.length > 0 && (
              <>
                <p className="mb-2 mt-5 text-sm font-semibold">오답이 많은 주제부터 복습하기</p>
                <ul className="flex flex-wrap gap-2">
                  {weakSpots.map(([slug, s]) => (
                    <li key={slug} className="max-w-full">
                      <Chip asChild className="max-w-full whitespace-normal">
                        <Link prefetch={false} href={s.href} target="_blank" rel="noopener">
                          {s.title} · {s.n}개<ArrowUpRight aria-label="새 탭" />
                        </Link>
                      </Chip>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </details>
        </Card>
      )}

      <div ref={review} tabIndex={-1} className="focus:outline-none">
        <div className={styles.reviewHead}>
          <h2 className="text-lg font-bold tracking-tight">문항별 해설</h2>
          <div className="flex flex-wrap gap-1.5">
            {filters
              .filter(([, , n]) => n > 0)
              .map(([id, label, n]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {label} {n}
                </button>
              ))}
          </div>
        </div>
        <div className="space-y-3" key={filter}>
          {visible.map(({ q, i }) => (
            <ReviewItem
              key={q.id}
              question={q}
              index={i}
              mine={picked[i]}
              marked={marked.includes(q.id)}
              initial={i === first.i}
            />
          ))}
        </div>
      </div>

      <div className={styles.actions}>
        {onRestore && <Button onClick={onRestore}>시험 결과로 돌아가기</Button>}
        <Button variant="primary" onClick={onStart}>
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

function ReviewItem({
  question: q,
  index,
  mine,
  marked,
  initial,
}: {
  question: Resolved;
  index: number;
  mine?: number;
  marked: boolean;
  initial: boolean;
}) {
  const ok = mine === q.answerIndex;
  const trap = q.trap;
  return (
    <details open={initial} className={styles.review}>
      <summary>
        <span className={styles.reviewLabel}>
          <span>{index + 1}번</span>
          {ok ? (
            <Badge tone="good">
              <Check aria-hidden />
              정답
            </Badge>
          ) : (
            <Badge tone="bad">
              <X aria-hidden />
              {mine === undefined ? "미응답" : "오답"}
            </Badge>
          )}
          {marked && <Bookmark size={15} aria-label="표시한 문항" fill="currentColor" />}
        </span>
        <strong>{q.archTitle}</strong>
        <ChevronDown aria-hidden size={18} />
      </summary>
      <div className={styles.body}>
        {q.situation && (
          <div className={styles.situation}>
            <strong>상황</strong>
            <p>{q.situation}</p>
          </div>
        )}
        <h3 className={styles.question}>{q.question}</h3>
        <div className={styles.answers}>
          {!ok && (
            <div data-answer="mine">
              <strong>
                <X size={15} aria-hidden />내 답{mine !== undefined && " · " + (mine + 1) + "번"}
              </strong>
              <p>{mine === undefined ? "선택하지 않았습니다." : q.options[mine]}</p>
            </div>
          )}
          <div data-answer="correct">
            <strong>
              <Check size={15} aria-hidden />
              {ok ? "내 답과 정답" : "정답"} · {q.answerIndex + 1}번
            </strong>
            <p>{q.options[q.answerIndex]}</p>
          </div>
        </div>
        <details className={styles.options}>
          <summary>
            전체 보기 확인
            <ChevronDown size={15} aria-hidden />
          </summary>
          <ol>
            {q.options.map((option, i) => (
              <li key={i}>{option}</li>
            ))}
          </ol>
        </details>
        <div className={styles.explanation}>
          <span>{q.tier === "judgement" ? "설계 판단 기준" : `${TIER_META[q.tier].label} · 판단 기준`}</span>
          <strong>{q.criterion}</strong>
          <p>{q.explanation}</p>
          {trap && !ok && (
            <div className={styles.pitfall}>
              <strong>
                <CircleAlert size={16} aria-hidden />
                {trap.index === mine
                  ? "내가 고른 " + (mine + 1) + "번이 틀린 이유"
                  : trap.index + 1 + "번과 헷갈리기 쉬운 점"}
              </strong>
              {mine !== trap.index && <p className="font-medium">“{q.options[trap.index]}”</p>}
              <p>{trap.why}</p>
            </div>
          )}
        </div>
        <div className={styles.studyLinks}>
          <Link href={q.archHref + "#diagram"} target="_blank" rel="noopener" prefetch={false}>
            <Network aria-hidden size={16} />
            구조와 요청 흐름
            <ArrowUpRight aria-label="새 탭" size={14} />
          </Link>
          {q.term && (
            <Link href={"/glossary#" + q.term.id} target="_blank" rel="noopener" prefetch={false}>
              <BookOpen size={16} aria-hidden />
              {q.term.label}
              <ArrowUpRight size={14} aria-label="새 탭" />
            </Link>
          )}
        </div>
      </div>
    </details>
  );
}
