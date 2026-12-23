"use client";

import { useState } from "react";
import { useCatalogQuery, updateCatalogQuery } from "@/lib/use-catalog-query";
import Link from "next/link";
import {
  ArrowUp,
  ChevronDown,
  GitCompareArrows,
  LayoutGrid,
  List,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { DIFFICULTIES, categoriesOfDomain } from "@/content/taxonomy";
import type { DomainId, CategoryId } from "@/content/types";
import { cn } from "@/lib/utils";
import { useProgress } from "@/lib/progress";
import { matchesName, normalizeSearch } from "@/lib/architecture-search";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleChip } from "@/components/ui/chip";
import { SearchField } from "@/components/ui/input";
import { TopicCard, type CatalogItem } from "./TopicCard";
import styles from "./catalog.module.css";

const prompts: Record<CategoryId, string> = {
  "ui-structure": "주문 화면을 어떤 크기의 조각으로 나눌까요?",
  state: "필터와 주문 목록은 누가 관리할까요?",
  rendering: "첫 화면을 언제, 어디서 만들까요?",
  "code-organization": "변경될 코드를 어떻게 묶고 연결할까요?",
  "frontend-boundary": "팀이 나뉘거나 연결이 끊겨도 화면이 동작하려면?",
  internal: "주문 기능을 어떤 기준으로 나누고 연결할까요?",
  system: "주문과 결제를 한 번에 배포할까요, 따로 배포할까요?",
  communication: "응답을 기다릴까요, 나중에 처리하도록 맡길까요?",
  data: "조회가 느리거나 여러 서비스 중 하나만 실패한다면?",
  boundary: "화면과 서버 사이의 요청은 어디에서 조율할까요?",
};

function toggle(list: string[], value: string) {
  return (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]).join(",");
}

function ComparisonTray({ selected, domain }: { selected: CatalogItem[]; domain: DomainId }) {
  const slugs = selected.map((s) => s.slug);
  return (
    <aside className={styles.tray} aria-label="선택한 비교 대상">
      <p role="status" className="flex-1 text-sm font-semibold sm:flex-none">
        {selected.length === 1 ? "1개 더 선택하세요" : `비교 ${selected.length}/3`}
      </p>
      <div className={styles.selection}>
        {selected.map(({ slug, title, overview }) => (
          <button
            key={slug}
            type="button"
            aria-label={title + " 선택 해제"}
            onClick={() => updateCatalogQuery({ pick: toggle(slugs, slug) })}
          >
            <span>{overview.label}</span>
            <X size={14} aria-hidden />
          </button>
        ))}
      </div>
      <Button
        size="sm"
        className="px-1.5 text-xs"
        variant="ghost"
        onClick={() => updateCatalogQuery({ pick: "" })}
      >
        전체 해제
      </Button>
      {selected.length > 1 && (
        <Button variant="primary" className="h-9 px-2.5" asChild>
          <Link href={`/compare?pick=${slugs.join(",")}&domain=${domain}#result`}>
            <GitCompareArrows aria-hidden />
            {selected.length}개 비교
          </Link>
        </Button>
      )}
    </aside>
  );
}

export function ArchitectureBrowser({ items, domain }: { items: CatalogItem[]; domain: DomainId }) {
  const [expanded, setExpanded] = useState(false);
  const { completed } = useProgress();
  const params = useCatalogQuery();
  const categoryList = categoriesOfDomain(domain);
  const within = (key: string, ids: string[]) =>
    [...new Set(params.get(key)?.split(","))].filter((id) => ids.includes(id));
  const categories = within(
    "category",
    categoryList.map((c) => c.id),
  );
  const levels = within(
    "level",
    DIFFICULTIES.map((d) => d.id),
  );
  const slugs = within(
    "pick",
    items.map((a) => a.slug),
  ).slice(0, 3);
  const selected = slugs.map((slug) => items.find((a) => a.slug === slug)!);
  const compact = params.get("view") === "list";
  const query = params.get("q") ?? "";
  const needle = normalizeSearch(query);
  const unfinished = params.get("unfinished") === "1";
  const done = items.filter((a) => completed.includes(a.slug)).length;
  const count = categories.length + levels.length + Number(unfinished);
  const active = !!query || !!count;
  const reset = () => updateCatalogQuery({ q: "", category: "", level: "", unfinished: "" });
  const byName = items.filter((a) => matchesName(a, needle));
  // 약어가 이름에 있으면 본문에서 그 약어를 언급한 글보다 해당 주제를 먼저 찾습니다.
  const namesOnly = /^[a-z0-9]{1,5}$/.test(needle) && byName.length > 0;
  const filtered = items.filter((a) => {
    if (categories.length && !categories.includes(a.category)) return false;
    if (levels.length && !levels.includes(a.difficulty)) return false;
    if (unfinished && completed.includes(a.slug)) return false;
    if (!needle || byName.includes(a)) return true;
    return !namesOnly && normalizeSearch(a.haystack + " " + a.overview.principle).includes(needle);
  });
  return (
    <div>
      <div id="catalog" className="border-y border-border py-3.5">
        <div className="flex items-center gap-2">
          <SearchField
            value={query}
            onValueChange={(q) => updateCatalogQuery({ q })}
            aria-label="아키텍처 검색"
            placeholder="이름·약어·문제"
            className="min-w-0 flex-1"
          />
          <Button
            className="h-11 px-2.5 md:hidden"
            variant={count ? "primary" : "secondary"}
            aria-expanded={expanded}
            aria-controls="architecture-filters"
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal aria-hidden />
            필터{count ? ` ${count}` : ""}
          </Button>
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <span className="text-sm text-fg-muted">
              {done}/{items.length}개 완료
            </span>
            <ToggleChip
              pressed={unfinished}
              onClick={() => updateCatalogQuery({ unfinished: unfinished ? "" : "1" })}
            >
              미완료만
            </ToggleChip>
          </div>
        </div>
        <div
          id="architecture-filters"
          className={cn(
            "mt-3 flex-wrap items-center justify-between gap-3 md:flex",
            !expanded && "hidden",
          )}
        >
          <fieldset className="flex min-w-0 flex-wrap items-center gap-1.5">
            <legend className="sr-only">분류</legend>
            <span aria-hidden className="mr-1 text-sm font-semibold">
              분류
            </span>
            {categoryList.map((c) => (
              <ToggleChip
                key={c.id}
                pressed={categories.includes(c.id)}
                title={c.label}
                onClick={() => updateCatalogQuery({ category: toggle(categories, c.id) })}
              >
                {c.short}
              </ToggleChip>
            ))}
          </fieldset>
          <fieldset className="mt-3 flex min-w-0 flex-wrap items-center gap-1.5 md:mt-0">
            <legend className="sr-only">난이도</legend>
            <span aria-hidden className="mr-1 text-sm font-semibold">
              난이도
            </span>
            {DIFFICULTIES.map((d) => (
              <ToggleChip
                key={d.id}
                pressed={levels.includes(d.id)}
                title={d.description}
                onClick={() => updateCatalogQuery({ level: toggle(levels, d.id) })}
              >
                {d.label}
              </ToggleChip>
            ))}
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center gap-2 md:hidden">
            <span className="mr-1 text-sm font-semibold">진도</span>
            <ToggleChip
              pressed={unfinished}
              onClick={() => updateCatalogQuery({ unfinished: unfinished ? "" : "1" })}
            >
              미완료만
            </ToggleChip>
            <span className="text-xs text-fg-muted">
              {done}/{items.length}개 완료
            </span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2">
          <p className="text-sm font-medium text-fg-muted" role="status">
            {active ? "검색 결과" : "전체 주제"}{" "}
            <strong className="text-accent">{filtered.length}개</strong>
          </p>
          {active && (
            <button
              className="flex items-center gap-0.5 py-1.5 text-xs font-semibold text-fg-muted hover:text-accent"
              onClick={reset}
            >
              <X size={13} aria-hidden />
              초기화
            </button>
          )}
        </div>
        <div role="group" aria-label="보기 방식" className="flex rounded-lg bg-bg-inset p-1">
          {[
            { mode: "", label: "그림", Icon: LayoutGrid },
            { mode: "list", label: "목록", Icon: List },
          ].map(({ mode, label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-pressed={compact === !!mode}
              onClick={() => updateCatalogQuery({ view: mode })}
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-fg-muted aria-pressed:bg-bg-elevated aria-pressed:text-accent aria-pressed:shadow-sm sm:text-sm"
            >
              <Icon size={15} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <Card tone="dashed" className="mt-5 flex flex-col items-center gap-2 px-3 py-8 text-center">
          <SearchX size={25} className="text-fg-muted" aria-hidden />
          <p className="font-semibold">조건에 맞는 주제가 없습니다.</p>
          <p className="text-sm text-fg-muted">
            {unfinished && done === items.length
              ? "이 영역의 모든 주제를 완료했습니다."
              : "검색어를 줄이거나 필터를 해제해 보세요."}
          </p>
          <Button variant="outline" className="mt-1" onClick={reset}>
            전체 {items.length}개 보기
          </Button>
        </Card>
      ) : (
        <div className="mt-4 space-y-9">
          {categoryList.map((category, i) => {
            const group = filtered.filter((a) => a.category === category.id);
            if (!group.length) return null;
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <div className="flex items-center justify-between gap-1">
                  <h2
                    id={`cat-${category.id}`}
                    className="flex flex-wrap items-center gap-2 text-lg font-bold tracking-tight sm:text-xl"
                  >
                    {category.label}
                    <span className="text-sm font-medium text-fg-muted">{group.length}개</span>
                  </h2>
                  {i > 0 && (
                    <Link
                      className="inline-flex shrink-0 items-center gap-1 text-xs text-fg-muted hover:text-accent"
                      href="#catalog"
                    >
                      <ArrowUp size={14} aria-hidden />
                      검색
                    </Link>
                  )}
                </div>
                <details className="group mb-3 mt-1 text-sm leading-relaxed text-fg-muted">
                  <summary className="flex w-fit list-none items-center gap-1 hover:text-accent">
                    {prompts[category.id]}{" "}
                    <ChevronDown
                      size={15}
                      className="shrink-0 text-accent group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <div className="mt-2 max-w-3xl border-l-2 border-accent-border pl-3">
                    <p>{category.description}</p>
                    <p className="mt-1">
                      <strong className="font-semibold text-fg">비교할 때 </strong>
                      {category.comparability}
                    </p>
                  </div>
                </details>
                <ul className={compact ? styles.list : styles.grid}>
                  {group.map((a) => (
                    <TopicCard
                      key={a.slug}
                      item={a}
                      compact={compact}
                      done={completed.includes(a.slug)}
                      selected={slugs.includes(a.slug)}
                      full={slugs.length === 3}
                      onToggle={() => updateCatalogQuery({ pick: toggle(slugs, a.slug) })}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      {selected.length > 0 && <ComparisonTray selected={selected} domain={domain} />}
    </div>
  );
}
