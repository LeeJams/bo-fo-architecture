"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Flag,
  HelpCircle,
  RotateCcw,
  Scale,
} from "lucide-react";
import { hrefForSlug } from "@/content/architectures";
import { examHref } from "@/content/exams";
import { DOMAIN_FILTERS, DOMAIN_META, type DomainFilter } from "@/components/DomainFilter";
import { Term } from "@/components/architecture/Term";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDisclosure } from "@/lib/use-disclosure";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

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

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]"
      role="progressbar"
      aria-label="학습 진도"
      aria-valuenow={done}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuetext={`${total}개 중 ${done}개 완료, ${pct}퍼센트`}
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

function StepRow({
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
    <li className={cn("flex gap-3 p-4 sm:gap-5 sm:p-5", isNext && "bg-accent-subtle/50")}>
      <span
        aria-hidden
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
          done
            ? "bg-good-subtle text-good"
            : isNext
              ? "bg-accent text-accent-fg"
              : "bg-bg-subtle text-fg-muted",
        )}
      >
        {done ? <Check className="size-4" /> : index + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs text-fg-subtle">
          {done && <span className="mr-2 font-semibold text-good">완료</span>}
          {isNext && <span className="mr-2 font-semibold text-accent">여기부터</span>}
          {step.difficultyLabel} · 약 {step.readingMinutes}분
        </p>
        <h3>
          <Link
            href={stepHref(step.slug, pathId)}
            className="group flex items-center justify-between gap-2 font-bold hover:text-accent"
          >
            {step.title}
            <ArrowRight
              className="size-4 shrink-0 text-accent transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-fg-muted">{step.heading}</p>
        <details className="group mt-2">
          <summary className="flex w-fit list-none items-center gap-1 text-sm font-medium text-accent hover:underline">
            준비할 내용과 확인 질문
            <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {/* 선수 개념 */}
            <div className="rounded-lg bg-bg-subtle p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fg-muted">
                <BookOpen className="size-3.5 shrink-0" aria-hidden />
                먼저 알고 있으면 좋은 것
              </p>
              {step.prereqTerms.length > 0 ? (
                <p className="mb-2 flex flex-wrap gap-x-1.5 gap-y-1 text-sm leading-relaxed">
                  {step.prereqTerms.map((t) => (
                    <Term key={t.id} id={t.id} />
                  ))}
                </p>
              ) : null}
              <ul className="space-y-1">
                {step.prereqSkills.map((s) => (
                  <li key={s} className="text-sm leading-relaxed text-fg-muted">
                    · {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* 학습 후 */}
            <div className="rounded-lg bg-bg-subtle p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fg-muted">
                <HelpCircle className="size-3.5 shrink-0" aria-hidden />
                마치면 답할 수 있게 되는 질문
              </p>
              <ul className="space-y-1.5">
                {step.canAnswer.map((q) => (
                  <li key={q} className="text-sm leading-relaxed text-fg-muted">
                    · {q}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            <span className="font-semibold text-fg">왜 이 순서인가 · </span>
            {step.why}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            <span className="font-semibold text-fg">다음으로 · </span>
            {step.next}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="sm" asChild>
              <Link href={stepHref(step.slug, pathId)}>
                {done ? "다시 보기" : "읽기"} <ArrowRight aria-hidden />
              </Link>
            </Button>
            {step.compare && (
              <Link
                href={`/compare?pick=${step.compare.pick.join(",")}`}
                className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                <Scale className="size-4 shrink-0" aria-hidden />
                {step.compare.label}
              </Link>
            )}
          </div>
        </details>
      </div>
    </li>
  );
}

function PathSteps({ path, completed }: { path: PreparedPath; completed: string[] }) {
  const nextIndex = path.steps.findIndex((s) => !completed.includes(s.slug));
  return (
    <div className="border-t border-border px-4 py-5 sm:px-6">
      <p className="max-w-[44rem] text-[0.9375rem] leading-relaxed text-fg-muted">
        {path.goal}
      </p>
      <details className="mt-2 text-sm leading-relaxed">
        <summary className="w-fit font-medium text-accent">추천 대상과 학습 범위</summary>
        <div className="mt-3 grid gap-4 text-fg-muted sm:grid-cols-2">
          <ul className="list-disc space-y-1 pl-5">
            {path.audience.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p>{path.notCovered}</p>
        </div>
      </details>
      <Card asChild className="mt-5 divide-y divide-border overflow-hidden">
        <ol>
          {path.steps.map((step, i) => (
            <StepRow
              key={step.slug}
              step={step}
              index={i}
              done={completed.includes(step.slug)}
              isNext={i === nextIndex}
              pathId={path.id}
            />
          ))}
        </ol>
      </Card>
      <div className="mt-5 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <Flag className="size-4 text-accent" aria-hidden />
          경로를 마친 뒤
        </p>
        <p className="mt-1 max-w-[44rem] leading-relaxed text-fg-muted">{path.afterward}</p>
        <Link
          href={examHref(path.domain)}
          className="mt-2 inline-flex items-center gap-1 font-medium text-accent hover:underline"
        >
          {DOMAIN_META[path.domain].label} 종합 시험{" "}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function PathsView({
  paths,
  domainOfSlug,
  filter,
}: {
  paths: PreparedPath[];
  domainOfSlug: Record<string, "frontend" | "backend">;
  filter: DomainFilter;
}) {
  const { active, toggle } = useDisclosure();
  const { completed, last, reset } = useProgress();
  const [confirming, setConfirming] = React.useState(false);
  const shown = paths.filter((p) => filter === "all" || p.domain === filter);
  const scope = Object.keys(domainOfSlug).filter(
    (slug) => filter === "all" || domainOfSlug[slug] === filter,
  );
  const done = scope.filter((slug) => completed.includes(slug)).length;
  const scopeLabel = DOMAIN_FILTERS.find((f) => f.id === filter)!.label;
  const recent = last && scope.includes(last.slug) ? last : null;

  return (
    <>
      {(recent || done > 0) && (
        <Card padding="smUp" className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-auto">
              <p className="mb-2 text-sm font-semibold">
                {scopeLabel} 진도 · {scope.length}개 중 {done}개 완료
              </p>
              <ProgressBar done={done} total={scope.length} />
            </div>
            {recent && (
              <Link
                href={recent.href}
                className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                이어서 보기 · {recent.title}{" "}
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            )}
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {shown.map((path) => {
          const { Icon } = DOMAIN_META[path.domain];
          const todo = path.steps.filter((s) => !completed.includes(s.slug));
          const count = path.steps.length - todo.length;
          const next = todo[0];
          const remaining = todo.reduce((sum, s) => sum + s.readingMinutes, 0);
          const open = active === path.id;
          return (
            <Card asChild key={path.id} active={open} interactive>
              <section aria-labelledby={`title-${path.id}`}>
                <div
                  id={path.id}
                  className={cn(
                    "relative grid items-center gap-x-5 gap-y-4 rounded-lg p-4 transition-colors sm:p-5 md:grid-cols-[1fr_auto] md:px-6",
                    open ? "rounded-b-none bg-accent-subtle/40" : "hover:bg-bg-subtle/50",
                  )}
                >
                  <div className="flex items-start gap-4">
                    <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-accent-subtle text-accent sm:flex">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fg-muted">
                        <Icon className="size-4 text-accent sm:hidden" aria-hidden />
                        {path.steps.length}단계
                        <Clock className="ml-1 size-3.5" aria-hidden />약 {path.totalMinutes}분
                        {count > 0 && (
                          <span className="font-semibold text-accent">
                            {count}/{path.steps.length}단계 완료
                            {remaining > 0 && ` · 약 ${remaining}분 남음`}
                          </span>
                        )}
                      </p>
                      <h2 className="mt-1.5 text-xl font-bold">
                        <button
                          type="button"
                          id={`title-${path.id}`}
                          aria-expanded={open}
                          aria-controls={`steps-${path.id}`}
                          onClick={() => toggle(path.id)}
                          className={cn(
                            "text-left after:absolute after:inset-0 after:rounded-lg hover:text-accent focus-visible:after:outline-2 focus-visible:after:outline-accent",
                            open && "text-accent",
                          )}
                        >
                          {path.title}
                          <span className="sr-only">{open ? " 단계 접기" : " 단계 보기"}</span>
                        </button>
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-fg-muted">
                        {path.subtitle}
                      </p>
                      {count > 0 && (
                        <div className="mt-3 max-w-80">
                          <ProgressBar done={count} total={path.steps.length} />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:pl-15 md:pl-0">
                    <Button
                      variant={count > 0 ? "primary" : "outline"}
                      className="relative"
                      asChild
                    >
                      <Link href={next ? stepHref(next.slug, path.id) : examHref(path.domain)}>
                        <span className="sr-only">{path.title} </span>
                        {next ? (count ? "이어서 읽기" : "시작하기") : "종합 시험 보기"}
                        <ArrowRight aria-hidden />
                      </Link>
                    </Button>
                    <span
                      aria-hidden
                      className="pointer-events-none inline-flex items-center gap-1 text-sm font-medium text-accent"
                    >
                      {open ? "단계 접기" : "단계 보기"}
                      <ChevronDown
                        className={cn("size-4 transition-transform", open && "rotate-180")}
                      />
                    </span>
                  </div>
                </div>
                <div id={`steps-${path.id}`} hidden={!open} className="animate-fade-in">
                  {open && (
                    <>
                      <PathSteps path={path} completed={completed} />
                      <button
                        type="button"
                        className="flex w-full items-center justify-center gap-1.5 border-t border-border py-3 text-sm font-medium text-accent hover:bg-accent-subtle"
                        onClick={() => {
                          toggle(path.id);
                          document
                            .getElementById(`title-${path.id}`)
                            ?.focus({ preventScroll: true });
                        }}
                      >
                        단계 접기 <ArrowUp className="size-4" aria-hidden />
                      </button>
                    </>
                  )}
                </div>
              </section>
            </Card>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-subtle">
        <p>글에서 ‘학습 완료로 표시’를 누르면 이 브라우저에 진도가 저장됩니다.</p>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span role="alert">두 영역의 진도와 최근 읽은 글을 모두 지울까요?</span>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                reset();
                setConfirming(false);
              }}
            >
              모두 지우기
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              취소
            </Button>
          </div>
        ) : (
          (recent || done > 0) && (
            <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
              <RotateCcw aria-hidden />
              전체 진도 초기화
            </Button>
          )
        )}
      </div>
    </>
  );
}
