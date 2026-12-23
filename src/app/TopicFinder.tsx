"use client";

import { useCatalogQuery, updateCatalogQuery } from "@/lib/use-catalog-query";
import Link from "next/link";
import { ArrowRight, ChevronDown, SearchX } from "lucide-react";
import type { ArchitectureSummary } from "@/content/architectures";
import { DOMAINS, categoriesOfDomain } from "@/content/taxonomy";
import { matchesName, normalizeSearch } from "@/lib/architecture-search";
import { DOMAIN_META } from "@/components/DomainFilter";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/input";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import { scenarios } from "@/content/glossary/illustrations";

type Topic = Pick<ArchitectureSummary, "slug" | "title" | "englishTitle" | "category" | "domain">;
export function TopicFinder({ topics }: { topics: Topic[] }) {
  const query = useCatalogQuery().get("q") ?? "";
  const setQuery = (q: string) => updateCatalogQuery({ q }, true);
  const needle = normalizeSearch(query);
  const results = needle ? topics.filter((item) => matchesName(item, needle)) : topics;

  return (
    <section id="topics" aria-labelledby="topics-heading" className="mt-10">
      <div className="mb-5 grid items-center gap-3 sm:grid-cols-2">
        <h2 id="topics-heading" className="text-2xl font-bold tracking-tight">
          주제별로 찾아보기
        </h2>
        <SearchField
          aria-label="전체 아키텍처 검색"
          value={query}
          onValueChange={setQuery}
          placeholder={`이름·약어로 ${topics.length}개 주제 검색`}
        />
      </div>
      <p role="status" className="sr-only">
        {results.length}개 주제
      </p>
      {results.length === 0 && (
        <Card tone="dashed" className="grid justify-items-center gap-2 px-4 py-8 text-center">
          <SearchX size={24} className="text-fg-muted" aria-hidden />
          <p>일치하는 주제가 없습니다.</p>
          <button
            type="button"
            className="text-sm font-semibold text-accent"
            onClick={() => setQuery("")}
          >
            전체 주제 보기
          </button>
        </Card>
      )}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {DOMAINS.map((domain) => {
          const { Icon } = DOMAIN_META[domain.id];
          const items = results.filter((t) => t.domain === domain.id);
          if (!items.length) return null;
          return (
            <Card key={domain.id} asChild>
              <section className="min-w-0">
                <Link
                  href={domain.href}
                  className="group block rounded-t-xl px-4 py-4 hover:bg-bg-subtle sm:px-5"
                >
                  <h3 className="flex items-center gap-2 text-xl font-bold group-hover:text-accent">
                    <span
                      className={`grid size-9 place-items-center rounded-xl ${domain.id === "frontend" ? "bg-[var(--d-inbound-bg)] text-[var(--d-inbound)]" : "bg-[var(--d-core-bg)] text-[var(--d-core)]"}`}
                    >
                      <Icon size={19} aria-hidden />
                    </span>
                    {domain.short}
                    <span className="text-sm font-medium text-fg-muted">
                      {needle ? "검색 " : ""}
                      {items.length}개
                    </span>
                    <ArrowRight
                      size={19}
                      className="ml-auto text-accent transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </h3>
                  {!needle && (
                    <>
                      <p className="my-3 text-sm leading-relaxed text-fg-muted">
                        {domain.id === "frontend"
                          ? "필터를 바꾸면 어떤 화면이 다시 그려질까요?"
                          : "주문부터 결제까지 각 서비스는 무엇을 맡을까요?"}
                      </p>
                      <ConceptStrip sketch={scenarios[domain.id]} />
                    </>
                  )}
                </Link>
                <div className="divide-y divide-border border-t border-border">
                  {categoriesOfDomain(domain.id).map((cat) => {
                    const group = items.filter((t) => t.category === cat.id);
                    if (!group.length) return null;
                    return (
                      <details
                        key={cat.id + (needle ? "-search" : "")}
                        open={needle ? true : undefined}
                        className="group"
                      >
                        <summary className="flex list-none items-center gap-2 px-4 py-3 text-sm font-semibold hover:text-accent sm:px-5">
                          {cat.label}{" "}
                          <span className="text-xs font-medium text-fg-muted">
                            {group.length}개
                          </span>
                          <ChevronDown
                            size={17}
                            className="ml-auto text-fg-muted group-open:rotate-180"
                            aria-hidden
                          />
                        </summary>
                        <ul className="mx-3 mb-3 rounded-xl bg-bg-subtle p-1.5">
                          {group.map((a) => (
                            <li key={a.slug}>
                              <Link
                                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-bg-elevated hover:text-accent"
                                prefetch={false}
                                href={`/${a.domain}/${a.slug}`}
                              >
                                {a.title}
                                <ArrowRight
                                  size={15}
                                  className="shrink-0 text-accent"
                                  aria-hidden
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              </section>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
