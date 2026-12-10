"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Target, Trophy } from "lucide-react";
import { TIER_META, examHref, type ExamTier } from "@/content/exams";
import type { ExamLevel } from "@/content/exams/levels";
import { levelFor } from "@/content/exams/levels";
import type { DomainId } from "@/content/types";
import { DOMAIN_META } from "@/components/DomainFilter";
import { useExamRecords } from "@/lib/exam-record";
import { useHydrated } from "@/lib/use-hydrated";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ExamCard {
  domain: DomainId;
  title: string;
  subtitle: string;
  count: number;
  tiers: Record<ExamTier, number>;
  covers: number;
}

/**
 * 시험 목록.
 *
 * 최고 기록이 브라우저에만 있어서 클라이언트 컴포넌트입니다. 하이드레이션이
 * 끝나기 전에는 기록 칸을 비워 두어 서버 HTML 과 어긋나지 않게 합니다.
 */
export function ExamIndex({
  exams,
  levels,
}: {
  exams: ExamCard[];
  levels: ExamLevel[];
}) {
  const { records, clear } = useExamRecords();
  const hydrated = useHydrated();
  const [confirming, setConfirming] = React.useState(false);

  const hasAny = hydrated && Object.keys(records).length > 0;

  return (
    <div className="space-y-10">
      {/* 시험 카드 ─────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2">
        {exams.map((e) => {
          const { label, tone, Icon } = DOMAIN_META[e.domain];
          const rec = hydrated ? records[e.domain] : undefined;
          const level = rec ? levelFor(rec.correct, rec.total) : null;

          return (
            <article
              key={e.domain}
              className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge tone={tone}>
                  <Icon aria-hidden />
                  {label}
                </Badge>
                <span className="text-xs tabular-nums text-[var(--fg-subtle)]">
                  {e.count}문항 · 아키텍처 {e.covers}개
                </span>
              </div>

              <h2 className="text-lg font-bold tracking-tight">
                <Link
                  href={examHref(e.domain)}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {e.title}
                </Link>
              </h2>
              <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {e.subtitle}
              </p>

              <ul className="mt-3 flex flex-wrap gap-1.5">
                {(Object.keys(TIER_META) as ExamTier[]).map((t) => (
                  <li key={t}>
                    <Badge tone={TIER_META[t].tone}>
                      {TIER_META[t].label} {e.tiers[t]}
                    </Badge>
                  </li>
                ))}
              </ul>

              {/* 최고 기록 — 없으면 자리도 두지 않습니다. */}
              {rec && level ? (
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-2 text-[0.875rem]">
                  <Trophy
                    className="size-3.5 shrink-0 text-[var(--accent)]"
                    aria-hidden
                  />
                  <span className="font-semibold tabular-nums text-[var(--accent)]">
                    {level.grade} · {rec.correct}/{rec.total}
                  </span>
                  <span className="text-[var(--fg-muted)]">
                    {level.title} · {rec.attempts}회 응시
                  </span>
                </p>
              ) : null}

              <div className="mt-auto pt-4">
                <Link
                  href={examHref(e.domain)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <Target className="size-3.5" aria-hidden />
                  {rec ? "다시 응시하기" : "응시하기"}
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* 등급표 ───────────────────────────────── */}
      <section aria-labelledby="levels">
        <h2 id="levels" className="mb-1.5 text-xl font-bold tracking-tight">
          등급
        </h2>
        <p className="mb-4 max-w-[44rem] text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          정답 비율로 정해집니다. 칭호는 개발자라면 한 번쯤 겪어 본 장면에서
          가져왔습니다 &mdash; 맨 아래 칸도 비난이 아니라 출발선입니다.
        </p>

        <ol className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)]">
          {levels.map((l, i) => (
            <li
              key={l.grade}
              className={cn(
                "flex flex-wrap items-baseline gap-x-3 gap-y-1 bg-[var(--bg-elevated)] p-4",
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
              <span className="w-32 shrink-0 text-[0.9375rem] font-semibold">
                {l.title}
              </span>
              <span className="w-16 shrink-0 text-xs tabular-nums text-[var(--fg-subtle)]">
                {l.min}% 이상
              </span>
              <span className="min-w-[14rem] flex-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {l.taunt}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* 기록 지우기 ───────────────────────────── */}
      {hasAny ? (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clear();
                  setConfirming(false);
                }}
                className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] px-3 py-1.5 text-sm font-semibold text-[var(--bad)]"
              >
                정말 지우기
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--fg-muted)]"
              >
                취소
              </button>
              <span className="text-xs text-[var(--fg-subtle)]">
                최고 기록과 응시 횟수가 모두 지워집니다. 학습 진도는 그대로
                둡니다.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              시험 기록 지우기
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
