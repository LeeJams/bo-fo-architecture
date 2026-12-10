"use client";

import * as React from "react";
import { hrefForSlug } from "@/content/architectures";
import Link from "next/link";
import { AlertTriangle, Link2, Monitor, Search, Server, Shuffle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { GlossaryScope } from "@/content/glossary";
import {
  DomainFilterNav,
  domainHref,
  type DomainFilter,
} from "@/components/DomainFilter";

export interface GlossaryEntry {
  id: string;
  scope: GlossaryScope;
  term: string;
  english?: string;
  plain: string;
  oms: string;
  notToConfuse?: string;
  related: { slug: string; label: string }[];
  /** 검색 대상 문자열(소문자). */
  haystack: string;
}

/**
 * 용어 옆에 붙는 표시. 색만으로 구분하지 않도록 글자와 아이콘을 함께 둡니다.
 */
const SCOPE_META: Record<
  GlossaryScope,
  { label: string; tone: "accent" | "info" | "neutral"; Icon: typeof Monitor }
> = {
  frontend: { label: "프론트엔드", tone: "accent", Icon: Monitor },
  backend: { label: "백엔드", tone: "info", Icon: Server },
  shared: { label: "공통", tone: "neutral", Icon: Shuffle },
};

/** 공통 용어는 어느 쪽으로 걸러도 함께 보입니다 — 한쪽에서 사라지면 안 되니까요. */
function inFilter(scope: GlossaryScope, filter: DomainFilter) {
  return filter === "all" || scope === "shared" || scope === filter;
}

/*
 * 영역과 검색어 모두 URL 이 정합니다.
 *
 * 다만 타자마다 주소를 바꾸면 글자 하나에 서버 왕복이 한 번씩 생기므로,
 * 입력하는 동안은 여기서 들고 있다가 영역 링크를 누를 때 그 시점의 검색어를
 * 주소에 실어 보냅니다. 첫 렌더는 주소에 적힌 검색어로 시작하므로, 공유받은
 * 링크를 열면 서버가 보낸 화면과 브라우저가 그리는 화면이 같습니다.
 */
export function GlossaryBrowser({
  entries,
  filter,
  counts,
  initialQuery,
}: {
  entries: GlossaryEntry[];
  filter: DomainFilter;
  counts: Record<DomainFilter, number>;
  initialQuery: string;
}) {
  const [query, setQuery] = React.useState(initialQuery);
  const [active, setActive] = React.useState<string | null>(null);

  // 다른 페이지의 용어 팝오버에서 /glossary#id 로 들어오면 그 항목을 강조합니다.
  React.useEffect(() => {
    function sync() {
      const id = window.location.hash.replace("#", "");
      setActive(id || null);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const needle = query.trim().toLowerCase();
  const shown = entries
    .filter(
      (e) =>
        inFilter(e.scope, filter) && (!needle || e.haystack.includes(needle)),
    )
    /*
     * 한쪽으로 걸렀을 때는 그 영역의 용어를 먼저 보여 주고 공통 용어를 뒤에
     * 둡니다. 공통 용어가 앞에 섞여 있으면 "프론트엔드로 걸렀는데 왜 의존성이
     * 제일 먼저 나오지?"가 됩니다. '전체'에서는 쓴 순서(개념이 이어지는
     * 순서)를 그대로 둡니다.
     */
    .sort((a, b) => {
      if (filter === "all") return 0;
      return Number(a.scope === "shared") - Number(b.scope === "shared");
    });

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-[var(--border)] bg-[var(--bg)]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <label htmlFor="glossary-search" className="sr-only">
          용어 검색
        </label>
        <div className="relative max-w-[44rem]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--fg-subtle)]"
            aria-hidden
          />
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="용어, 영문 표기, 설명으로 검색 (예: 멱등, port, 보상)"
            className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] py-2.5 pl-9 pr-10 text-sm outline-none placeholder:text-[var(--fg-subtle)] focus-visible:border-[var(--accent-border)] focus-visible:ring-2 focus-visible:ring-[var(--accent-subtle)]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-[var(--fg-subtle)] hover:text-[var(--fg)]"
            >
              <X className="size-4" aria-hidden />
              <span className="sr-only">검색어 지우기</span>
            </button>
          ) : null}
        </div>
        <DomainFilterNav
          current={filter}
          counts={counts}
          hrefFor={(d) =>
            domainHref("/glossary", d, { q: query.trim() || undefined })
          }
          className="mt-2.5"
        />

        <p
          className="mt-2 max-w-[44rem] text-xs text-[var(--fg-subtle)]"
          aria-live="polite"
          role="status"
        >
          {needle
            ? `${shown.length}개 용어가 검색되었습니다.`
            : filter === "all"
              ? `${shown.length}개 용어`
              : `${shown.length}개 용어 · 양쪽에서 쓰는 공통 용어를 포함합니다`}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-subtle)] p-6 text-center text-sm text-[var(--fg-muted)]">
          {filter === "all"
            ? "검색 결과가 없습니다. 다른 표현으로 찾아보거나, 아키텍처 목록에서 관련 페이지를 직접 열어 보세요."
            : "이 영역에는 검색 결과가 없습니다. '전체'로 바꿔 보시면 다른 영역의 용어까지 함께 찾습니다."}
        </p>
      ) : (
        /*
         * 용어 카드는 각자 완결된 조각이라 가로로 나란히 두어도 읽는 순서가
         * 깨지지 않습니다. 폭이 넓어지면 단을 늘려 한 화면에 더 많이 보이게
         * 하되, 한 장의 폭이 너무 좁아지지 않도록 세 단에서 멈춥니다.
         * items-start 를 두어 짧은 카드가 같은 줄의 긴 카드 높이에 맞춰
         * 늘어나지 않게 합니다.
         */
        <dl className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((entry) => (
            <div
              key={entry.id}
              id={entry.id}
              className={cn(
                "scroll-mt-32 rounded-[var(--radius-lg)] border bg-[var(--bg-elevated)] p-5",
                active === entry.id
                  ? "border-[var(--accent-border)] shadow-[var(--shadow-sm)]"
                  : "border-[var(--border)]",
              )}
            >
              <dt className="mb-2 flex flex-wrap items-baseline gap-2">
                <a
                  href={`#${entry.id}`}
                  onClick={() => setActive(entry.id)}
                  className="group text-lg font-semibold tracking-tight"
                >
                  {entry.term}
                  <Link2
                    className="ml-1.5 inline size-3.5 text-[var(--fg-subtle)] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden
                  />
                  <span className="sr-only">이 용어로 바로 가는 링크</span>
                </a>
                {entry.english ? (
                  <span className="font-mono text-xs text-[var(--fg-subtle)]">
                    {entry.english}
                  </span>
                ) : null}
                {(() => {
                  const { label, tone, Icon } = SCOPE_META[entry.scope];
                  return (
                    <Badge tone={tone} className="ml-auto">
                      <Icon aria-hidden />
                      {label}
                    </Badge>
                  );
                })()}
              </dt>
              <dd>
                <p className="text-[0.9375rem] leading-relaxed">{entry.plain}</p>

                <div className="mt-3 rounded-[var(--radius)] bg-[var(--bg-subtle)] p-3.5">
                  <p className="mb-1 text-[0.75rem] font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
                    주문 관리 시스템에서는
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {entry.oms}
                  </p>
                </div>

                {entry.notToConfuse ? (
                  <p className="mt-3 rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-3.5 text-[0.875rem] leading-relaxed">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--warn)]">
                      <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
                      혼동 주의
                    </span>
                    <span className="mx-1.5 text-[var(--fg-subtle)]">·</span>
                    {entry.notToConfuse}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.related.map((r) => (
                    <Link
                      key={r.slug}
                      href={hrefForSlug(r.slug)}
                      className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                    >
                      {r.label}
                    </Link>
                  ))}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
