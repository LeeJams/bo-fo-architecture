"use client";

import Link from "next/link";
import { hrefForSlug } from "@/content/architectures";
import { BookOpen } from "lucide-react";
import { GLOSSARY_BY_ID } from "@/content/glossary";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * Inline glossary term. Renders as a button so it is reachable by keyboard,
 * and falls back to plain text if the id is unknown.
 */
export function Term({ id, children }: { id: string; children?: React.ReactNode }) {
  const term = GLOSSARY_BY_ID.get(id);
  const label = children ?? term?.term ?? id;

  if (!term) return <>{label}</>;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline rounded-sm border-b border-dashed border-[var(--accent)] text-[var(--accent)] decoration-dashed underline-offset-4 transition-colors hover:bg-[var(--accent-subtle)]"
          aria-label={`${term.term} 용어 설명 보기`}
        >
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <div className="mb-2 flex items-baseline gap-2">
          <BookOpen className="size-4 shrink-0 translate-y-0.5 text-[var(--accent)]" aria-hidden />
          <h4 className="text-sm font-semibold">{term.term}</h4>
          {term.english ? (
            <span className="font-mono text-xs text-[var(--fg-subtle)]">
              {term.english}
            </span>
          ) : null}
        </div>

        <p className="mb-3 text-[0.875rem] leading-relaxed">{term.plain}</p>

        <div className="mb-3 rounded-[var(--radius)] bg-[var(--bg-subtle)] p-3">
          <p className="mb-1 text-[0.75rem] font-semibold text-[var(--fg-subtle)]">
            주문 관리 시스템에서는
          </p>
          <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
            {term.oms}
          </p>
        </div>

        {term.notToConfuse ? (
          <p className="mb-3 rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-3 text-[0.875rem] leading-relaxed">
            <span className="font-semibold text-[var(--warn)]">혼동 주의 · </span>
            {term.notToConfuse}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          {term.related.map((r) => (
            <Link
              key={r.slug}
              href={hrefForSlug(r.slug)}
              className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              {r.label}
            </Link>
          ))}
          <Link
            href={`/glossary#${term.id}`}
            className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
          >
            용어 사전
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
