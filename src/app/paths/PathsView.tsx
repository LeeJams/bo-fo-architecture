"use client";

import * as React from "react";
import { hrefForSlug } from "@/content/architectures";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  CircleDot,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  Monitor,
  Scale,
  Server,
  Target,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Term } from "@/components/architecture/Term";
import { examHref } from "@/content/exams";
import {
  DOMAIN_FILTERS,
  type DomainFilter,
} from "@/components/DomainFilter";

export interface PreparedStep {
  slug: string;
  title: string;
  readingMinutes: number;
  difficultyLabel: string;
  heading: string;
  prereqTerms: { id: string; term: string }[];
  prereqSkills: string[];
  why: string;
  canAnswer: string[];
  next: string;
  compare?: { label: string; pick: string[] };
}

export interface PreparedPath {
  id: string;
  domain: "frontend" | "backend";
  title: string;
  subtitle: string;
  audience: string[];
  goal: string;
  notCovered: string;
  afterward: string;
  steps: PreparedStep[];
  totalMinutes: number;
}

/** 색만으로 구분하지 않도록 글자와 아이콘을 함께 둡니다. */
const DOMAIN_META = {
  frontend: { label: "프론트엔드", tone: "accent", Icon: Monitor },
  backend: { label: "백엔드", tone: "info", Icon: Server },
} as const;

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]"
      role="progressbar"
      aria-valuenow={done}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuetext={`${total}단계 중 ${done}단계 완료, ${pct}퍼센트`}
    >
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** 상세 페이지가 '다음 단계'를 알 수 있도록 어느 경로인지 실어 보냅니다. */
function stepHref(slug: string, pathId: string) {
  return `${hrefForSlug(slug)}?path=${encodeURIComponent(pathId)}`;
}

function StepCard({
  step,
  index,
  done,
  isNext,
  pathId,
}: {
  step: PreparedStep;
  index: number;
  done: boolean;
  isNext: boolean;
  pathId: string;
}) {
  return (
    <li className="relative pl-10 sm:pl-12">
      {/* 세로 연결선 — 마지막 항목에서는 끊어집니다. */}
      <span
        aria-hidden
        className="absolute left-[0.9375rem] top-9 bottom-0 w-px bg-[var(--border)] last:hidden sm:left-[1.1875rem]"
      />
      <span
        aria-hidden
        className={cn(
          "absolute left-0 top-1 flex size-8 items-center justify-center rounded-full border text-sm font-semibold sm:size-10",
          done
            ? "border-[var(--good-border)] bg-[var(--good-subtle)] text-[var(--good)]"
            : isNext
              ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent)]"
              : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-subtle)]",
        )}
      >
        {done ? <CheckCircle2 className="size-4 sm:size-5" /> : index + 1}
      </span>

      <article
        className={cn(
          "mb-5 rounded-[var(--radius-lg)] border bg-[var(--bg-elevated)] p-4 sm:p-5",
          isNext
            ? "border-[var(--accent-border)] shadow-[var(--shadow-sm)]"
            : "border-[var(--border)]",
        )}
      >
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {done ? (
            <Badge tone="good">
              <CheckCircle2 aria-hidden />
              완료
            </Badge>
          ) : isNext ? (
            <Badge tone="accent">
              <CircleDot aria-hidden />
              여기부터
            </Badge>
          ) : (
            <Badge tone="neutral">
              <Circle aria-hidden />
              {index + 1}단계
            </Badge>
          )}
          <Badge tone="outline">{step.difficultyLabel}</Badge>
          <span className="text-xs text-[var(--fg-subtle)]">
            약 {step.readingMinutes}분
          </span>
        </div>

        <h4 className="text-base font-semibold leading-snug">
          <Link
            href={stepHref(step.slug, pathId)}
            className="transition-colors hover:text-[var(--accent)]"
          >
            {step.title}
          </Link>
        </h4>
        <p className="mt-1 text-[0.875rem] font-medium leading-relaxed text-[var(--fg-muted)]">
          {step.heading}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {/* 선수 개념 */}
          <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
              <BookOpen className="size-3.5 shrink-0" aria-hidden />
              먼저 알고 있으면 좋은 것
            </p>
            {step.prereqTerms.length > 0 ? (
              <p className="mb-2 flex flex-wrap gap-x-1.5 gap-y-1 text-[0.875rem] leading-relaxed">
                {step.prereqTerms.map((t) => (
                  <Term key={t.id} id={t.id} />
                ))}
              </p>
            ) : null}
            <ul className="space-y-1">
              {step.prereqSkills.map((s) => (
                <li
                  key={s}
                  className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
                >
                  · {s}
                </li>
              ))}
            </ul>
          </div>

          {/* 학습 후 */}
          <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
              <HelpCircle className="size-3.5 shrink-0" aria-hidden />
              마치면 답할 수 있게 되는 질문
            </p>
            <ul className="space-y-1.5">
              {step.canAnswer.map((q) => (
                <li
                  key={q}
                  className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
                >
                  · {q}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-3 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          <span className="font-semibold text-[var(--fg)]">왜 이 순서인가 · </span>
          {step.why}
        </p>
        <p className="mt-2 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          <span className="font-semibold text-[var(--fg)]">다음으로 · </span>
          {step.next}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={stepHref(step.slug, pathId)}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            {done ? "다시 보기" : "읽기"}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
          {step.compare ? (
            <Link
              href={`/compare?pick=${step.compare.pick.join(",")}`}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              <Scale className="size-3.5" aria-hidden />
              {step.compare.label}
            </Link>
          ) : null}
        </div>
      </article>
    </li>
  );
}

function PathBlock({
  path,
  completed,
}: {
  path: PreparedPath;
  completed: string[];
}) {
  const doneSlugs = path.steps.filter((s) => completed.includes(s.slug));
  const nextStep = path.steps.find((s) => !completed.includes(s.slug));
  const remaining = path.steps
    .filter((s) => !completed.includes(s.slug))
    .reduce((sum, s) => sum + s.readingMinutes, 0);

  return (
    <section
      aria-labelledby={`path-${path.id}`}
      className="scroll-mt-24"
      id={path.id}
    >
      <header className="mb-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3
            id={`path-${path.id}`}
            className="text-2xl font-bold tracking-tight"
          >
            {path.title}
          </h3>
          {(() => {
            const { label, tone, Icon } = DOMAIN_META[path.domain];
            return (
              <Badge tone={tone}>
                <Icon aria-hidden />
                {label}
              </Badge>
            );
          })()}
        </div>
        <p className="mt-1 text-[0.9375rem] text-[var(--fg-muted)]">
          {path.subtitle}
        </p>

        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm font-semibold">
              {path.steps.length}단계 중 {doneSlugs.length}단계 완료
            </span>
            <span className="text-xs text-[var(--fg-subtle)]">
              전체 약 {path.totalMinutes}분
              {remaining > 0 && remaining !== path.totalMinutes
                ? ` · 남은 분량 약 ${remaining}분`
                : ""}
            </span>
          </div>
          <ProgressBar done={doneSlugs.length} total={path.steps.length} />
          <p className="mt-2 text-xs text-[var(--fg-subtle)]">
            완료 표시는 각 아키텍처 페이지 맨 아래의 &lsquo;학습 완료&rsquo;
            버튼으로 남깁니다. 브라우저에만 저장되므로 가입이 필요 없고, 다른
            기기와 공유되지도 않습니다.
          </p>
        </div>

        {nextStep ? (
          <Link
            href={stepHref(nextStep.slug, path.id)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Play className="size-3.5" aria-hidden />
            {doneSlugs.length === 0 ? "이 경로 시작하기" : "이어서 보기"} ·{" "}
            {nextStep.title}
          </Link>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--good-border)] bg-[var(--good-subtle)] px-4 py-2 text-sm font-semibold text-[var(--good)]">
              <Flag className="size-3.5" aria-hidden />이 경로를 모두 마쳤습니다
            </p>
            {/* 다 읽었으면 다음은 확인입니다. */}
            <Link
              href={examHref(path.domain)}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Target className="size-3.5" aria-hidden />
              종합 시험으로 확인하기
            </Link>
          </div>
        )}

        <dl className="mt-5 grid gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
          <div>
            <dt className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
              <Target className="size-3.5 shrink-0" aria-hidden />이 경로를 마치면
            </dt>
            <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {path.goal}
            </dd>
          </div>
          <div>
            <dt className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-muted)]">
              <Wrench className="size-3.5 shrink-0" aria-hidden />
              이런 분께
            </dt>
            <dd>
              <ul className="space-y-1">
                {path.audience.map((a) => (
                  <li
                    key={a}
                    className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
                  >
                    · {a}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="mb-1.5 text-xs font-semibold text-[var(--warn)]">
              다루지 않는 것
            </dt>
            <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {path.notCovered}
            </dd>
          </div>
        </dl>
      </header>

      <ol className="list-none">
        {path.steps.map((step, i) => (
          <StepCard
            key={step.slug}
            step={step}
            index={i}
            done={completed.includes(step.slug)}
            isNext={nextStep?.slug === step.slug}
            pathId={path.id}
          />
        ))}
      </ol>

      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-5">
        <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
          <Flag className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
          경로를 마친 뒤
        </p>
        <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          {path.afterward}
        </p>
      </div>
    </section>
  );
}

/*
 * 영역은 URL 이 정하고(위쪽 머리말의 링크), 이 컴포넌트는 진도만 들고
 * 있습니다. 진도는 브라우저(localStorage)에 있으므로 링크로 영역을 바꿔도
 * 그대로 남습니다.
 */
export function PathsView({
  paths,
  domainOfSlug,
  filter,
}: {
  paths: PreparedPath[];
  domainOfSlug: Record<string, "frontend" | "backend">;
  filter: DomainFilter;
}) {
  const { completed, last, reset } = useProgress();
  const [confirming, setConfirming] = React.useState(false);

  const shown = paths.filter((p) => filter === "all" || p.domain === filter);

  /*
   * 진도도 고른 영역에 맞춥니다. 프론트엔드만 보고 있는데 "45개 중 3개"라고
   * 하면 남은 42개 중 몇 개가 내 영역인지 알 수 없습니다.
   */
  const allSlugs = Object.keys(domainOfSlug);
  const scopeSlugs =
    filter === "all"
      ? allSlugs
      : allSlugs.filter((slug) => domainOfSlug[slug] === filter);
  const doneInScope = completed.filter((slug) =>
    filter === "all" ? true : domainOfSlug[slug] === filter,
  ).length;
  const scopeLabel =
    filter === "all"
      ? "전체"
      : DOMAIN_FILTERS.find((f) => f.id === filter)!.label;

  /*
   * '이어서 보기'는 마지막으로 연 페이지입니다. 프론트엔드만 보고 있는데
   * 백엔드 페이지를 이어서 보라고 하면 영역을 고른 의미가 없으므로, 고른
   * 영역의 페이지일 때만 둡니다.
   */
  const lastInScope =
    last && (filter === "all" || domainOfSlug[last.slug] === filter)
      ? last
      : null;

  return (
    <div className="space-y-14">
      {/* ── 전체 진도 · 이어서 보기 · 초기화 ──────────────── */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-[14rem] flex-1">
            <p className="mb-2 text-sm font-semibold">
              {scopeLabel} 진도 · {scopeSlugs.length}개 중 {doneInScope}개 완료
            </p>
            <ProgressBar done={doneInScope} total={scopeSlugs.length} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastInScope ? (
              <Link
                href={lastInScope.href}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-2 text-sm font-medium text-[var(--accent)]"
              >
                <Play className="size-3.5" aria-hidden />
                이어서 보기 · {lastInScope.title}
              </Link>
            ) : null}

            {confirming ? (
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setConfirming(false);
                  }}
                  className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] px-3 py-2 text-sm font-semibold text-[var(--bad)]"
                >
                  정말 초기화
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--fg-muted)]"
                >
                  취소
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={completed.length === 0 && !last}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm transition-colors",
                  completed.length === 0 && !last
                    ? "cursor-not-allowed text-[var(--fg-subtle)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]",
                )}
              >
                <RotateCcw className="size-3.5" aria-hidden />
                진도 초기화
              </button>
            )}
          </div>
        </div>
        <p
          className="mt-3 text-xs text-[var(--fg-subtle)]"
          aria-live="polite"
          role="status"
        >
          {confirming
            ? "초기화하면 완료 표시와 '이어서 보기' 기록이 모두 지워집니다. 되돌릴 수 없습니다."
            : "진도는 이 브라우저에만 저장됩니다. 서버로 보내지 않고, 가입도 필요 없습니다."}
        </p>
      </div>

      {/* ── 경로 바로가기 ─────────────────────────────────── */}
      <div className="!mt-8">
        <nav aria-label="경로 바로가기" className="flex flex-wrap gap-2">
          {shown.map((p) => (
            <Link
              key={p.id}
              href={`#${p.id}`}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[0.875rem] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              {p.title} · {p.steps.length}단계
            </Link>
          ))}
        </nav>
      </div>

      {shown.map((path) => (
        <PathBlock key={path.id} path={path} completed={completed} />
      ))}
    </div>
  );
}
