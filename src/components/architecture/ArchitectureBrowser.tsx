"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Clock, Search, SlidersHorizontal, X } from "lucide-react";
import type { ArchitectureSummary } from "@/content/architectures";
import {
  CONCERNS,
  DIFFICULTIES,
  categoriesOfDomain,
} from "@/content/taxonomy";
import type { CategoryId, DifficultyId, DomainId } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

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
  const { completed } = useProgress();

  const needle = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (needle && !item.haystack.includes(needle)) return false;
    if (categories.length > 0 && !categories.includes(item.category)) return false;
    if (levels.length > 0 && !levels.includes(item.difficulty)) return false;
    return true;
  });

  const hasFilters = needle !== "" || categories.length > 0 || levels.length > 0;

  function toggle<T>(list: T[], value: T, set: (next: T[]) => void) {
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  return (
    <div>
      {/* ── search ───────────────────────────────────────── */}
      <div className="relative mb-4">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--fg-subtle)]"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="이름, 해결하는 문제, 구성 요소로 검색 (예: 포트, 재고, 이벤트)"
          aria-label="아키텍처 검색"
          className="w-full rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm placeholder:text-[var(--fg-subtle)]"
        />
      </div>

      {/* ── filters ──────────────────────────────────────── */}
      <div className="mb-6 space-y-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--fg-subtle)]">
          <SlidersHorizontal className="size-3.5" aria-hidden />
          필터
        </p>

        <fieldset>
          <legend className="mb-2 text-xs text-[var(--fg-muted)]">분류</legend>
          <div className="flex flex-wrap gap-2">
            {categoryList.map((c) => {
              const on = categories.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(categories, c.id, setCategories)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    on
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]",
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs text-[var(--fg-muted)]">이해 난이도</legend>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTIES.map((d) => {
              const on = levels.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  title={d.description}
                  onClick={() => toggle(levels, d.id, setLevels)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    on
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)]",
                  )}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategories([]);
              setLevels([]);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] hover:underline"
          >
            <X className="size-3.5" aria-hidden />
            필터 초기화
          </button>
        ) : null}
      </div>

      <p aria-live="polite" className="mb-4 text-sm text-[var(--fg-muted)]">
        {filtered.length}개 항목
        {hasFilters ? ` · 전체 ${items.length}개 중` : ""}
      </p>

      {/* ── results, grouped by category ─────────────────── */}
      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] p-10 text-center">
          <p className="mb-1 font-medium">조건에 맞는 항목이 없습니다.</p>
          <p className="text-sm text-[var(--fg-muted)]">
            검색어를 줄이거나 필터를 해제해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {categoryList.map((category) => {
            const group = filtered.filter((i) => i.category === category.id);
            if (group.length === 0) return null;
            return (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <h2
                  id={`cat-${category.id}`}
                  className="text-lg font-semibold tracking-tight"
                >
                  {category.label}
                </h2>
                <p className="mb-1 mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">
                  {category.description}
                </p>
                <p className="mb-4 rounded-[var(--radius)] border border-[var(--info-border)] bg-[var(--info-subtle)] px-3 py-2 text-xs leading-relaxed">
                  <span className="font-semibold text-[var(--info)]">비교 가능성 · </span>
                  {category.comparability}
                </p>

                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {group.map((item) => {
                    const done = completed.includes(item.slug);
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/${item.domain}/${item.slug}`}
                          className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--accent-subtle)]"
                        >
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <h3 className="text-base font-semibold leading-snug">
                              {item.title}
                            </h3>
                            {done ? (
                              <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--good-subtle)] px-2 py-0.5 text-[0.75rem] font-medium text-[var(--good)]">
                                <Check className="size-3" aria-hidden />
                                완료
                              </span>
                            ) : null}
                          </div>
                          <p className="mb-3 flex-1 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                            {item.oneLiner}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone={DIFFICULTY_TONE[item.difficulty]}>
                              {DIFFICULTIES.find((d) => d.id === item.difficulty)?.label}
                            </Badge>
                            <Badge tone="outline">
                              {CONCERNS[item.concern].label}
                            </Badge>
                            <Badge tone="neutral">
                              <Clock aria-hidden />
                              {item.readingMinutes}분
                            </Badge>
                          </div>
                        </Link>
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
