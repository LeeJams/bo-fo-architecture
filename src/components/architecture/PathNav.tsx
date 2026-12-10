"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Flag, Route, Target } from "lucide-react";
import { examHref } from "@/content/exams";
import type { DomainId } from "@/content/types";

/**
 * 학습 경로를 따라 읽는 중일 때, 상세 페이지 안에서 바로 다음 단계로
 * 넘어가기 위한 띠.
 *
 * 어느 경로를 따라 읽는 중인지는 주소의 `?path=` 가 정합니다. 한 아키텍처가
 * 여러 경로에 들어 있을 수 있어서, 경로를 모르면 '다음'이 하나로 정해지지
 * 않기 때문입니다. 경로 페이지에서 들어오면 그 값이 붙고, 아래의 이전·다음
 * 링크도 같은 값을 이어서 들고 갑니다.
 *
 * 주소를 읽어야 해서 클라이언트 컴포넌트이고, 상세 페이지 본문이 정적
 * 생성에서 빠지지 않도록 호출하는 쪽에서 Suspense 로 감쌉니다.
 */

export interface PathNavStep {
  slug: string;
  title: string;
  href: string;
  heading: string;
}

export interface PathNavPosition {
  pathId: string;
  pathTitle: string;
  domain: DomainId;
  index: number;
  total: number;
  nextReason: string;
  prev?: PathNavStep;
  next?: PathNavStep;
}

function withPath(href: string, pathId: string) {
  return `${href}?path=${encodeURIComponent(pathId)}`;
}

/** 경로 페이지의 해당 경로 자리로 돌아갑니다. */
function pathIndexHref(pathId: string) {
  return `/paths#${pathId}`;
}

export function PathNav({
  positions,
  selfHref,
}: {
  positions: PathNavPosition[];
  /** 지금 보고 있는 글의 주소. 경로를 고르는 링크가 여기로 되돌아옵니다. */
  selfHref: string;
}) {
  const params = useSearchParams();
  const asked = params.get("path");

  if (positions.length === 0) return null;

  const current =
    positions.find((p) => p.pathId === asked) ??
    // 경로를 안 밝히고 들어왔어도, 이 글이 속한 경로가 하나뿐이면 '다음'이
    // 하나로 정해집니다. 둘 이상이면 고르게 둡니다.
    (positions.length === 1 ? positions[0] : null);

  if (!current) {
    return (
      <nav
        aria-label="이 글이 속한 학습 경로"
        className="mt-10 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-5"
      >
        <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
          <Route className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />
          이 글은 학습 경로 {positions.length}개에 들어 있습니다
        </p>
        <ul className="flex flex-wrap gap-2">
          {positions.map((p) => (
            <li key={p.pathId}>
              <Link
                href={withPath(selfHref, p.pathId)}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1.5 text-[0.875rem] text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
              >
                {p.pathTitle} · {p.index + 1}/{p.total}단계로 읽기
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-[var(--fg-subtle)]">
          경로를 고르면 아래에 이전·다음 단계가 생겨 바로 이어 볼 수 있습니다.
        </p>
      </nav>
    );
  }

  return (
    <nav
      aria-label="학습 경로에서 이어 보기"
      className="mt-10 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-5"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)]">
          <Route className="size-4 shrink-0" aria-hidden />
          <Link href={pathIndexHref(current.pathId)} className="hover:underline">
            {current.pathTitle}
          </Link>
        </p>
        <p className="text-xs text-[var(--fg-muted)]">
          {current.total}단계 중{" "}
          <span className="font-semibold tabular-nums text-[var(--fg)]">
            {current.index + 1}단계
          </span>
        </p>
      </div>

      {current.next ? (
        <>
          <p className="mb-3 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
            <span className="font-semibold text-[var(--fg)]">다음으로 · </span>
            {current.nextReason}
          </p>
          <Link
            href={withPath(current.next.href, current.pathId)}
            className="group flex items-center gap-3 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--accent)]"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-[var(--fg-subtle)]">
                {current.index + 2}단계
              </span>
              <span className="block font-semibold text-[var(--accent)]">
                {current.next.title}
              </span>
              <span className="mt-0.5 block text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {current.next.heading}
              </span>
            </span>
            <ArrowRight
              className="size-5 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </>
      ) : (
        <>
          <p className="mb-3 flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--good-border)] bg-[var(--good-subtle)] px-4 py-3 text-sm font-semibold text-[var(--good)]">
            <Flag className="size-4 shrink-0" aria-hidden />이 경로의 마지막
            단계입니다
          </p>
          {/* 다 읽은 다음에 할 일은 확인입니다. */}
          <Link
            href={examHref(current.domain)}
            className="group flex items-center gap-3 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--accent)]"
          >
            <Target
              className="size-5 shrink-0 text-[var(--accent)]"
              aria-hidden
            />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-[var(--accent)]">
                종합 시험으로 확인하기
              </span>
              <span className="mt-0.5 block text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                20문항으로 여러 아키텍처를 가로질러 묻습니다. 결과는 등급으로
                나옵니다.
              </span>
            </span>
            <ArrowRight
              className="size-5 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {current.prev ? (
          <Link
            href={withPath(current.prev.href, current.pathId)}
            className="inline-flex items-center gap-1.5 text-[0.875rem] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
            {current.index}단계 · {current.prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link
          href={pathIndexHref(current.pathId)}
          className="inline-flex items-center gap-1.5 text-[0.875rem] text-[var(--fg-muted)] transition-colors hover:text-[var(--accent)]"
        >
          경로 전체 보기
          <ArrowRight className="size-3.5 shrink-0" aria-hidden />
        </Link>
      </div>
    </nav>
  );
}

/*
 * 주소를 읽기 전에 그려지는 자리.
 *
 * 띠는 '다음 단계'가 있을 때(한 칸 더 길다)와 마지막 단계일 때 높이가
 * 다릅니다. 서버는 어느 쪽인지 알고 있으므로 그에 맞춰 자리를 잡아 두면,
 * 띠가 들어설 때 아래 내용이 밀리지 않습니다.
 */
export function PathNavFallback({ hasNext }: { hasNext: boolean }) {
  return (
    <div
      aria-hidden
      className={`mt-10 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] ${
        hasNext ? "h-[17rem]" : "h-[10.5rem]"
      }`}
    />
  );
}
