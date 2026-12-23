"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Trophy } from "lucide-react";
import { TIER_META, examHref, type ExamTier } from "@/content/exams";
import type { ExamLevel } from "@/content/exams/levels";
import { levelFor } from "@/content/exams/levels";
import type { DomainId } from "@/content/types";
import { DOMAIN_META } from "@/components/DomainFilter";
import { useExamRecords } from "@/lib/exam-record";
import { useHydrated } from "@/lib/use-hydrated";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import { scenarios } from "@/content/glossary/illustrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ExamCard {
  domain: DomainId;
  title: string;
  subtitle: string;
  count: number;
  pool: number;
  tiers: Record<ExamTier, number>;
  covers: number;
}

/**
 * 시험 목록.
 *
 * 최고 기록이 브라우저에만 있어서 클라이언트 컴포넌트입니다. 하이드레이션이
 * 끝나기 전에는 기록 칸을 비워 두어 서버 HTML 과 어긋나지 않게 합니다.
 */
export function ExamIndex({ exams, levels }: { exams: ExamCard[]; levels: ExamLevel[] }) {
  const { records, clear } = useExamRecords();
  const hydrated = useHydrated();
  const [confirming, setConfirming] = React.useState(false);

  const hasAny = hydrated && Object.keys(records).length > 0;

  return (
    <div className="space-y-10">
      {/* 시험 카드 ─────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2">
        {exams.map((e) => {
          const { Icon } = DOMAIN_META[e.domain];
          const rec = hydrated ? records[e.domain] : undefined;
          const level = rec ? levelFor(rec.correct, rec.total) : null;

          return (
            <Card key={e.domain} padding="mdUp" asChild>
              <article className="flex flex-col">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-accent">
                  <Icon className="size-4 shrink-0" aria-hidden />
                  아키텍처 {e.covers}개 · {e.pool}문항 중 {e.count}문항 출제
                </div>
                <h2 className="text-xl font-bold tracking-tight">
                  <Link href={examHref(e.domain)} className="hover:text-accent">
                    {e.title}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-[0.9375rem] leading-relaxed text-fg-muted">
                  {e.subtitle}
                </p>
                <div className="mt-4">
                  <ConceptStrip sketch={scenarios[e.domain]} />
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {(Object.keys(TIER_META) as ExamTier[]).map((t) => (
                    <li key={t}>
                      <Badge tone={TIER_META[t].tone}>
                        {TIER_META[t].label} {e.tiers[t]}문항
                      </Badge>
                    </li>
                  ))}
                </ul>

                {/* 최고 기록 — 없으면 자리도 두지 않습니다. */}
                {rec && level ? (
                  <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-2 text-[0.875rem]">
                    <Trophy className="size-3.5 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span className="font-semibold tabular-nums text-[var(--accent)]">
                      {level.grade} · {rec.correct}/{rec.total}
                    </span>
                    <span className="text-[var(--fg-muted)]">
                      {level.title} · {rec.attempts}회 응시
                    </span>
                  </p>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4">
                  <Button variant="primary" asChild>
                    <Link href={examHref(e.domain)}>
                      <span className="sr-only">{e.title} </span>
                      {rec ? "다시 응시하기" : "응시하기"}
                      <ArrowRight aria-hidden />
                    </Link>
                  </Button>
                  <Link
                    href={`/paths?domain=${e.domain}`}
                    className="text-sm font-medium text-fg-muted hover:text-accent"
                  >
                    먼저 학습하기
                  </Link>
                </div>
              </article>
            </Card>
          );
        })}
      </div>

      {/* 등급표 ───────────────────────────────── */}
      <section aria-labelledby="levels">
        <h2 id="levels" className="mb-1.5 text-xl font-bold tracking-tight">
          등급별 복습 가이드
        </h2>
        <p className="mb-4 max-w-[44rem] text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          {exams[0].count}문항 중 맞힌 개수로 등급과 다음 연습을 확인하세요.
        </p>

        <Card asChild>
          <ol className="overflow-hidden">
            {levels.map((l, i) => (
              <li
                key={l.grade}
                className={cn(
                  "grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-2 gap-y-1 p-4 md:grid-cols-[3rem_9rem_7rem_1fr] md:px-6",
                  i > 0 && "border-t border-[var(--border)]",
                )}
              >
                <span
                  className={cn(
                    "w-10 shrink-0 font-mono text-xl font-bold",
                    l.tone === "good" && "text-[var(--good)]",
                    l.tone === "accent" && "text-[var(--accent)]",
                    l.tone === "info" && "text-[var(--info)]",
                    l.tone === "warn" && "text-[var(--warn)]",
                    l.tone === "bad" && "text-[var(--bad)]",
                  )}
                >
                  {l.grade}
                </span>
                <span className="text-[0.9375rem] font-semibold">{l.title}</span>
                <span className="text-sm tabular-nums text-[var(--fg-subtle)]">
                  {Math.ceil((l.min * exams[0].count) / 100)}~
                  {i === 0
                    ? exams[0].count
                    : Math.ceil((levels[i - 1].min * exams[0].count) / 100) - 1}
                  개 정답
                  <span className="block text-xs">{l.min}% 이상</span>
                </span>
                <span className="col-span-full text-sm leading-relaxed text-fg-muted md:col-span-1">
                  {l.taunt}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      {/* 기록 지우기 ───────────────────────────── */}
      {hasAny ? (
        <Card tone="subtle" padding="sm">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  clear();
                  setConfirming(false);
                }}
              >
                정말 지우기
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
                취소
              </Button>
              <span className="text-xs text-[var(--fg-subtle)]">
                최고 기록과 응시 횟수가 모두 지워집니다. 학습 진도는 그대로 둡니다.
              </span>
            </div>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setConfirming(true)} className="-ml-3">
              <RotateCcw aria-hidden />
              시험 기록 지우기
            </Button>
          )}
        </Card>
      ) : null}
    </div>
  );
}
