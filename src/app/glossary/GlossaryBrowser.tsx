"use client";

import * as React from "react";
import { hrefForSlug } from "@/content/architectures";
import Link from "next/link";
import { AlertTriangle, Link2, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/input";
import type { GlossaryScope } from "@/content/glossary";
import {
  DOMAIN_META,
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
const SCOPE_META = {
  ...DOMAIN_META,
  shared: { label: "공통", tone: "neutral", Icon: Shuffle },
} as const;

/** 공통 용어는 어느 쪽으로 걸러도 함께 보입니다 — 한쪽에서 사라지면 안 되니까요. */
function inFilter(scope: GlossaryScope, filter: DomainFilter) {
  return filter === "all" || scope === "shared" || scope === filter;
}

export function GlossaryBrowser({
  entries,
  filter,
  initialQuery,
}: {
  entries: GlossaryEntry[];
  filter: DomainFilter;
  initialQuery: string;
}) {
  const [query, setQuery] = React.useState(initialQuery);
  const resultsRef = React.useRef<HTMLParagraphElement>(null);

  function showFirstResult() {
    const results = resultsRef.current;
    if (results && results.getBoundingClientRect().top < 160) {
      results.scrollIntoView({ behavior: "instant" });
    }
  }

  function search(value: string) {
    showFirstResult();
    setQuery(value);
    // 키 입력마다 서버에 요청하지 않고 현재 검색 결과를 공유할 수 있게 합니다.
    window.history.replaceState(null, "", domainHref("/glossary", filter, { q: value }));
  }

  const needle = query.trim().toLowerCase();
  const matches = entries.filter((e) => e.haystack.includes(needle));
  const counts = {
    all: matches.length,
    frontend: matches.filter((e) => inFilter(e.scope, "frontend")).length,
    backend: matches.filter((e) => inFilter(e.scope, "backend")).length,
  };
  const isName = (entry: GlossaryEntry) =>
    entry.term.toLowerCase().includes(needle) ||
    (entry.english ?? "").toLowerCase().includes(needle);
  const shown = matches
    .filter((e) => inFilter(e.scope, filter))
    /*
     * 한쪽으로 걸렀을 때는 그 영역의 용어를 먼저 보여 주고 공통 용어를 뒤에
     * 둡니다. 공통 용어가 앞에 섞여 있으면 "프론트엔드로 걸렀는데 왜 의존성이
     * 제일 먼저 나오지?"가 됩니다. '전체'에서는 쓴 순서(개념이 이어지는
     * 순서)를 그대로 둡니다.
     */
    .sort((a, b) => {
      if (needle) {
        const byName = Number(isName(b)) - Number(isName(a));
        if (byName) return byName;
      }
      if (filter === "all") return 0;
      return Number(a.scope === "shared") - Number(b.scope === "shared");
    });

  return (
    <div>
      <div className="sticky top-14 z-20 flex flex-wrap items-center gap-3 border-y border-border bg-bg/95 py-3 backdrop-blur sm:gap-5 sm:py-4">
        <SearchField
          aria-label="용어 검색"
          value={query}
          maxLength={100}
          onValueChange={search}
          placeholder="한글, 영문, 설명으로 검색"
          className="w-full min-w-0 md:flex-1"
        />
        <DomainFilterNav
          current={filter}
          counts={counts}
          onNavigate={showFirstResult}
          hrefFor={(d) => domainHref("/glossary", d, { q: query.trim() })}
        />
      </div>
      <p
        ref={resultsRef}
        className="my-4 scroll-mt-28 text-sm text-fg-muted md:scroll-mt-16"
        role="status"
      >
        {needle ? `검색 결과 ${shown.length}개` : `전체 ${shown.length}개`}
        {filter !== "all" && " · 공통 용어 포함"}
      </p>

      {shown.length === 0 ? (
        <Card tone="dashed" className="px-4 py-10 text-center">
          <p className="font-semibold">조건에 맞는 용어가 없습니다.</p>
          <p className="mb-4 mt-1 text-sm text-fg-muted">
            {counts.all
              ? "다른 영역에 일치하는 용어가 있습니다."
              : "검색어를 줄이거나 다른 표현으로 찾아보세요."}
          </p>
          {counts.all ? (
            <Button asChild>
              <Link href={domainHref("/glossary", "all", { q: query })}>
                전체 영역에서 보기
              </Link>
            </Button>
          ) : (
            <Button onClick={() => search("")}>검색 초기화</Button>
          )}
        </Card>
      ) : (
        <dl className="grid gap-4 md:grid-cols-2">
          {shown.map((entry) => (
            <Card
              key={entry.id}
              id={entry.id}
              padding="smUp"
              className="flex scroll-mt-28 flex-col target:border-accent target:ring-2 target:ring-accent-border md:scroll-mt-16"
            >
              <dt className="mb-3 flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <a
                    href={`#${entry.id}`}
                    className="group font-bold tracking-tight hover:text-accent sm:text-lg"
                  >
                    {entry.term}
                    <Link2
                      className="ml-1.5 inline size-3.5 text-fg-subtle group-hover:text-accent"
                      aria-hidden
                    />
                    <span className="sr-only"> 바로가기</span>
                  </a>
                  {entry.english && (
                    <span lang="en" className="mt-0.5 block text-sm text-fg-subtle">
                      {entry.english}
                    </span>
                  )}
                </span>
                {(() => {
                  const { label, tone, Icon } = SCOPE_META[entry.scope];
                  return (
                    <Badge tone={tone}>
                      <Icon aria-hidden />
                      {label}
                    </Badge>
                  );
                })()}
              </dt>
              <dd className="flex flex-1 flex-col">
                <p className="text-[0.9375rem] leading-relaxed">{entry.plain}</p>

                <div className="mt-4 border-l-2 border-accent-border pl-3.5">
                  <p className="mb-1 text-sm font-semibold text-accent">주문 관리 예시</p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {entry.oms}
                  </p>
                </div>

                {entry.notToConfuse ? (
                  <Callout
                    tone="warn"
                    title="혼동 주의"
                    icon={AlertTriangle}
                    inlineTitle
                    className="mt-3"
                  >
                    {entry.notToConfuse}
                  </Callout>
                ) : null}

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {entry.related.map((r) => (
                    <Chip key={r.slug} size="sm" asChild>
                      <Link href={hrefForSlug(r.slug)}>{r.label}</Link>
                    </Chip>
                  ))}
                </div>
              </dd>
            </Card>
          ))}
        </dl>
      )}
    </div>
  );
}
