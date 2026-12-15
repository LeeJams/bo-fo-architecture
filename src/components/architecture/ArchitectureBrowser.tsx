"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock, SlidersHorizontal, X } from "lucide-react";
import type { ArchitectureSummary } from "@/content/architectures";
import { CONCERNS, DIFFICULTIES, categoriesOfDomain } from "@/content/taxonomy";
import type { CategoryId, DifficultyId, DomainId } from "@/content/types";
import { cn } from "@/lib/utils";
import { useProgress } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleChip } from "@/components/ui/chip";
import { SearchField } from "@/components/ui/input";

const DIFFICULTY_TONE = {
  intro: "good",
  core: "accent",
  advanced: "warn",
} as const;

export function ArchitectureBrowser({
  items,
  domain,
}: {
  items: ArchitectureSummary[];
  domain: DomainId;
}) {
  // 분류 칩과 결과 묶음은 이 영역의 분류만 씁니다. 프론트엔드 목록에
  // 백엔드 분류가 섞여 보이면 고를 수 없는 필터가 됩니다.
  const categoryList = categoriesOfDomain(domain);
  const [query, setQuery] = React.useState("");
  const [categories, setCategories] = React.useState<CategoryId[]>([]);
  const [levels, setLevels] = React.useState<DifficultyId[]>([]);
  const [expanded, setExpanded] = React.useState(false);
  const { completed } = useProgress();

  const needle = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (needle && !item.haystack.includes(needle)) return false;
    if (categories.length > 0 && !categories.includes(item.category)) return false;
    if (levels.length > 0 && !levels.includes(item.difficulty)) return false;
    return true;
  });

  const count = categories.length + levels.length;
  const hasFilters = needle !== "" || count > 0;

  function reset() {
    setQuery("");
    setCategories([]);
    setLevels([]);
  }

  function toggle<T>(list: T[], value: T, set: (next: T[]) => void) {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  return (
    <div>
      <div className="border-y border-border py-4">
        <div className="flex items-center gap-2">
          <SearchField
            value={query}
            onValueChange={setQuery}
            placeholder="이름, 문제, 구성 요소 검색"
            aria-label="아키텍처 검색"
            className="min-w-0 flex-1"
          />
          <Button
            className="h-11 px-3 md:hidden"
            variant={count ? "primary" : "secondary"}
            aria-expanded={expanded}
            aria-controls="architecture-filters"
            onClick={() => setExpanded(!expanded)}
          >
            <SlidersHorizontal aria-hidden />
            필터{count ? ` ${count}` : ""}
          </Button>
        </div>
        <div
          id="architecture-filters"
          className={cn(
            "mt-4 flex-wrap gap-x-6 gap-y-3 md:flex md:justify-between",
            !expanded && "hidden",
          )}
        >
          <fieldset className="flex flex-wrap items-center gap-1.5">
            <legend className="sr-only">분류</legend>
            <span className="mr-1 text-sm font-semibold" aria-hidden>
              분류
            </span>
            {categoryList.map((c) => (
              <ToggleChip
                key={c.id}
                pressed={categories.includes(c.id)}
                onClick={() => toggle(categories, c.id, setCategories)}
                title={c.label}
                className="px-3 text-sm"
              >
                {c.short}
              </ToggleChip>
            ))}
          </fieldset>
          <fieldset className="mt-3 flex flex-wrap items-center gap-1.5 md:mt-0">
            <legend className="sr-only">난이도</legend>
            <span className="mr-1 text-sm font-semibold" aria-hidden>
              난이도
            </span>
            {DIFFICULTIES.map((d) => (
              <ToggleChip
                key={d.id}
                pressed={levels.includes(d.id)}
                title={d.description}
                onClick={() => toggle(levels, d.id, setLevels)}
                className="px-3 text-sm"
              >
                {d.label}
              </ToggleChip>
            ))}
          </fieldset>
        </div>
      </div>

      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-fg-muted">
            전체 {items.length}개 중{" "}
            <strong className="text-accent">{filtered.length}개</strong>
          </p>
          <Button variant="ghost" size="sm" onClick={reset}>
            <X aria-hidden />
            전체 초기화
          </Button>
        </div>
      )}

      {/* ── results, grouped by category ─────────────────── */}
      {filtered.length === 0 ? (
        <Card tone="dashed" className="mt-6 px-4 py-10 text-center">
          <p className="mb-1 font-medium">조건에 맞는 항목이 없습니다.</p>
          <p className="text-sm text-[var(--fg-muted)]">
            검색어를 줄이거나 필터를 해제해 보세요.
          </p>
        </Card>
      ) : (
        <div className="mt-7 space-y-10">
          {categoryList.map((category) => {
            const group = filtered.filter((i) => i.category === category.id);
            if (group.length === 0) return null;
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <h2
                  id={`cat-${category.id}`}
                  className="flex items-baseline gap-2 text-xl font-bold tracking-tight"
                >
                  {category.label}
                  <span className="text-sm font-medium text-fg-subtle">{group.length}개</span>
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  {category.description}
                </p>
                <details className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                  <summary className="w-fit font-medium text-accent">
                    비교할 때 살펴볼 점
                  </summary>
                  <p className="mt-2 max-w-[44rem] border-l-2 border-accent-border pl-3">
                    {category.comparability}
                  </p>
                </details>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((item) => {
                    const done = completed.includes(item.slug);
                    return (
                      <li key={item.slug}>
                        <Card
                          asChild
                          interactive
                          padding="smUp"
                          className="group h-full hover:shadow-sm"
                        >
                          <Link href={`/${item.domain}/${item.slug}`} className="flex flex-col">
                            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-fg-subtle">
                              <Badge tone={DIFFICULTY_TONE[item.difficulty]}>
                                {DIFFICULTIES.find((d) => d.id === item.difficulty)?.label}
                              </Badge>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="size-3.5" aria-hidden />
                                {item.readingMinutes}분
                              </span>
                              {done && (
                                <span className="ml-auto inline-flex items-center gap-1 font-semibold text-good">
                                  <Check className="size-3.5" aria-hidden />
                                  완료
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold leading-snug group-hover:text-accent">
                              {item.title}
                            </h3>
                            <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">
                              {item.oneLiner}
                            </p>
                            <span className="mt-4 flex items-center justify-between gap-2 text-xs text-fg-subtle">
                              {CONCERNS[item.concern].label}
                              <ArrowRight
                                className="size-4 text-accent transition-transform group-hover:translate-x-1"
                                aria-hidden
                              />
                            </span>
                          </Link>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
