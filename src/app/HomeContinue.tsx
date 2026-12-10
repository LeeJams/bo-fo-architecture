"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { useProgress } from "@/lib/progress";

/**
 * 진도가 있을 때만 나타나는 "이어서 보기" 카드.
 *
 * 서버에서는 진도를 알 수 없으므로(브라우저에만 저장됩니다) 첫 렌더에서는
 * 아무것도 그리지 않고, 읽은 기록이 있을 때만 나타납니다.
 */
export function HomeContinue({ total }: { total: number }) {
  const { completed, last } = useProgress();

  if (!last && completed.length === 0) return null;

  return (
    <div className="mb-10 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--accent)]">
            다시 오셨네요
          </p>
          <p className="mt-1 text-[0.875rem] text-[var(--fg-muted)]">
            {total}개 중 {completed.length}개를 완료했습니다.
            {last ? ` 마지막으로 본 문서는 "${last.title}"입니다.` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {last ? (
            <Link
              href={last.href}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Play className="size-3.5" aria-hidden />
              이어서 보기
            </Link>
          ) : null}
          <Link
            href="/paths"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium transition-colors hover:text-[var(--accent)]"
          >
            학습 경로에서 진도 보기
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}
