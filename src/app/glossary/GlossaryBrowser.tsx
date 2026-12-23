"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Link2, Shuffle, ChevronDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/input";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import type { GlossaryScope, GlossaryTerm } from "@/content/glossary";
import { topics, type Sketch, type Topic } from "@/content/glossary/illustrations";
import {
  DOMAIN_META,
  DomainFilterNav,
  domainHref,
  type DomainFilter,
} from "@/components/DomainFilter";
import styles from "./glossary.module.css";

export interface GlossaryEntry extends Omit<GlossaryTerm, "related"> {
  scope: GlossaryScope;
  related: { slug: string; label: string; href: string }[];
  topic: Topic;
  sketch: Sketch;
  aliases?: string;
  compare?: string;
}

const SCOPE_META = {
  ...DOMAIN_META,
  shared: { label: "공통", tone: "neutral", Icon: Shuffle },
} as const;

function inFilter(scope: GlossaryScope, filter: DomainFilter) {
  return filter === "all" || scope === "shared" || scope === filter;
}

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s./_·–-]+/g, "");
}

function searchRank(entry: GlossaryEntry, needle: string) {
  if (!needle) return 0;
  const names = [
    entry.term,
    entry.id,
    entry.english ?? "",
    ...(entry.english?.split(" · ") ?? []),
  ].map(normalize);
  if (names.includes(needle)) return 0;
  if (names.some((n) => n.includes(needle))) return 1;
  if (normalize(entry.aliases ?? "").includes(needle)) return 2;
  return [entry.plain, entry.oms, entry.notToConfuse, ...entry.related.map((r) => r.label)].some(
    (t) => t && normalize(t).includes(needle),
  )
    ? 3
    : -1;
}

export function GlossaryBrowser({
  entries,
  filter,
  topic,
  initialQuery,
}: {
  entries: GlossaryEntry[];
  filter: DomainFilter;
  topic?: Topic;
  initialQuery: string;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState(initialQuery);
  const [expanded, setExpanded] = React.useState(false);
  const filters = React.useRef<HTMLDivElement>(null);
  // Links from the exam and inline term popovers should open the example too.
  React.useEffect(() => {
    function reveal() {
      const target = document.getElementById(window.location.hash.slice(1));
      const example = target?.querySelector("details");
      if (!example) return;
      example.open = true;
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [filter, topic, initialQuery]);

  function showFirstResult() {
    const bar = filters.current;
    if (bar && bar.getBoundingClientRect().top <= 60) {
      bar.parentElement?.scrollIntoView({ behavior: "instant" });
    }
  }

  function search(value: string) {
    showFirstResult();
    setQuery(value);
    window.history.replaceState(
      null,
      "",
      domainHref("/glossary", filter, { q: value, topic: topic ?? "" }),
    );
  }

  const needle = normalize(query);
  const ranked = entries
    .map((entry) => ({ entry, rank: searchRank(entry, needle) }))
    .filter((item) => item.rank >= 0);
  const matches = ranked.filter(({ entry }) => !topic || entry.topic === topic);
  const count = (domain: DomainFilter) =>
    matches.filter(({ entry }) => inFilter(entry.scope, domain)).length;
  const counts = { all: matches.length, frontend: count("frontend"), backend: count("backend") };
  const shown = matches
    .filter(({ entry }) => inFilter(entry.scope, filter))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (filter === "all"
          ? 0
          : Number(a.entry.scope === "shared") - Number(b.entry.scope === "shared")),
    );
  const byId = new Map(entries.map((e) => [e.id, e]));
  const href = (d: DomainFilter, t?: Topic) =>
    domainHref("/glossary", d, { q: query.trim(), topic: t ?? "" });

  return (
    <div>
      <div ref={filters} className={styles.filters}>
        <SearchField
          aria-label="용어 검색"
          value={query}
          maxLength={100}
          onValueChange={search}
          placeholder="용어, 약어, 설명으로 검색"
          className="w-full min-w-0 md:flex-1"
        />
        <DomainFilterNav
          current={filter}
          counts={counts}
          onNavigate={showFirstResult}
          hrefFor={(d) => href(d, topic)}
        />
      </div>
      <nav className={styles.topics} aria-label="주제 선택">
        {[undefined, ...topics].map((t) => (
          <Link
            key={t ?? "all"}
            href={href(filter, t)}
            scroll={false}
            onNavigate={showFirstResult}
            aria-current={t === topic ? "true" : undefined}
          >
            {t ?? "모든 주제"}
          </Link>
        ))}
      </nav>
      <div className={styles.status}>
        <select
          className={styles.topicSelect}
          aria-label="주제 선택"
          value={topic ?? ""}
          onChange={(event) => {
            const selected = topics.find((t) => t === event.target.value);
            router.push(href(filter, selected), { scroll: false });
          }}
        >
          <option value="">모든 주제</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <p role="status">
          <span className="max-md:sr-only">{needle || topic ? "검색 결과" : "전체"} </span>
          {shown.length}개
          {filter !== "all" && <span className="max-md:sr-only"> · 공통 용어 포함</span>}
        </p>
        {shown.length > 0 && (
          <button type="button" aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "예시 모두 접기" : "예시 모두 펼치기"}
            <ChevronDown size={15} aria-hidden />
          </button>
        )}
      </div>
      {!shown.length ? (
        <Card tone="dashed" className="px-4 py-10 text-center">
          <p className="font-semibold">조건에 맞는 용어가 없습니다.</p>
          <p className="mb-4 mt-1 text-sm text-fg-muted">
            {ranked.length
              ? "다른 영역이나 주제에서 일치하는 용어를 찾았습니다."
              : "검색어를 줄이거나 다른 표현으로 찾아보세요."}
          </p>
          {ranked.length ? (
            <Button asChild>
              <Link href={href("all")}>전체 영역에서 보기</Link>
            </Button>
          ) : (
            <Button onClick={() => search("")}>검색 초기화</Button>
          )}
        </Card>
      ) : (
        <dl className={styles.grid}>
          {shown.map(({ entry }) => {
            const { label, tone, Icon } = SCOPE_META[entry.scope];
            const compare = entry.compare ? byId.get(entry.compare) : null;
            return (
              <div key={entry.id} id={entry.id} className={styles.card}>
                <dt>
                  <a href={"#" + entry.id}>
                    {entry.term}
                    <Link2 size={15} aria-hidden />
                    <span className="sr-only"> 바로가기</span>
                  </a>
                  <Badge tone={tone}>
                    <Icon aria-hidden />
                    {label}
                  </Badge>
                  {entry.english && (
                    <span className={styles.english} lang="en">
                      {entry.english}
                    </span>
                  )}
                </dt>
                <dd>
                  <ConceptStrip sketch={entry.sketch} />
                  <p className={styles.plain}>{entry.plain}</p>
                  <details open={expanded} className={styles.example}>
                    <summary>
                      주문 관리 예시{(entry.notToConfuse || compare) && "와 개념 비교"}
                      <ChevronDown size={17} aria-hidden />
                    </summary>
                    <p>{entry.oms}</p>
                    {entry.notToConfuse && (
                      <Callout
                        tone="warn"
                        title="혼동 주의"
                        icon={AlertTriangle}
                        inlineTitle
                        className="mt-3"
                      >
                        {entry.notToConfuse}
                      </Callout>
                    )}
                    {compare && (
                      <div className={styles.compare}>
                        <a href={"/glossary#" + compare.id}>
                          {compare.term}
                          <ArrowUpRight size={15} aria-hidden />
                        </a>
                        <p>{compare.plain}</p>
                      </div>
                    )}
                  </details>
                  <div className={styles.links}>
                    {entry.related.map((r) => (
                      <Link key={r.slug} href={r.href} prefetch={false}>
                        {r.label}
                        <ArrowUpRight size={14} aria-hidden />
                      </Link>
                    ))}
                  </div>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
