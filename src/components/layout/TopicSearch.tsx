"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, Server } from "lucide-react";
import { SearchField } from "@/components/ui/input";
import { categoryOf, domainOf } from "@/content/taxonomy";
import { matchesName, normalizeSearch } from "@/lib/architecture-search";
import type { Topic } from "./topics";

export function TopicSearch({ topics, onNavigate }: { topics: Topic[]; onNavigate: () => void }) {
  const [query, setQuery] = React.useState("");
  const list = React.useRef<HTMLUListElement>(null);
  const needle = normalizeSearch(query);
  const results = topics.filter(
    (topic) =>
      matchesName(topic, needle) ||
      normalizeSearch(categoryOf(topic.category).label).includes(needle),
  );

  function navigate(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || event.ctrlKey || event.altKey || event.metaKey) return;
    const links = Array.from(list.current?.querySelectorAll("a") ?? []);
    const input = event.currentTarget.querySelector("input");
    const i = links.findIndex((el) => el === event.target);
    if (!links.length || (event.target !== input && i === -1)) return;
    if (event.key === "Enter" && event.target === input) {
      event.preventDefault();
      links[0].click();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? i + 1 : i === -1 ? links.length - 1 : i - 1;
      (links[next] ?? input)?.focus();
    }
  }

  return (
    <div className="flex min-h-0 flex-col" onKeyDown={navigate}>
      <div className="space-y-3 px-4 pt-4 pb-2">
        <SearchField
          aria-label="아키텍처 이름 또는 분류"
          placeholder="이름, 약어, 분류로 검색"
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            list.current?.scrollTo(0, 0);
          }}
          className="text-base"
        />
        <div className="flex justify-between text-xs text-fg-muted">
          <span role="status">
            {needle ? "검색 결과" : "전체 주제"} {results.length}개
          </span>
          <span className="hidden sm:block">↑ ↓ 이동　↵ 열기　Esc 닫기</span>
        </div>
      </div>
      <ul
        ref={list}
        className="scrollbar-thin max-h-[54dvh] overflow-y-auto overscroll-contain px-2 pb-2"
      >
        {results.map((topic) => {
          const Icon = topic.domain === "frontend" ? Monitor : Server;
          return (
            <li key={topic.slug}>
              <Link
                href={`/${topic.domain}/${topic.slug}`}
                prefetch={false}
                onNavigate={onNavigate}
                className="group flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-bg-subtle focus-visible:bg-accent-subtle focus-visible:-outline-offset-2"
              >
                <span
                  className={
                    topic.domain === "frontend"
                      ? "rounded-lg bg-accent-subtle p-2 text-accent"
                      : "rounded-lg bg-good-subtle p-2 text-good"
                  }
                >
                  <Icon aria-hidden className="size-4" />
                </span>
                <span className="flex-1 text-sm font-semibold">
                  {topic.title}
                  <span className="mt-0.5 block text-xs font-normal text-fg-muted">
                    {domainOf(topic.domain).short} · {categoryOf(topic.category).label}
                  </span>
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 text-fg-subtle group-hover:text-accent"
                />
              </Link>
            </li>
          );
        })}
        {!results.length && (
          <li className="py-8 text-center text-sm text-fg-muted">
            다른 이름이나 약어로 찾아보세요.
          </li>
        )}
      </ul>
    </div>
  );
}
