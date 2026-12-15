"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, RotateCcw, X } from "lucide-react";
import type { ArchitectureSummary } from "@/content/architectures";
import { DOMAIN_META } from "@/components/DomainFilter";
import type { DomainId } from "@/content/types";
import { Button } from "@/components/ui/button";
import { ToggleChip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";
import { SearchField } from "@/components/ui/input";

interface ComparePickerProps {
  items: Pick<ArchitectureSummary, "slug" | "title" | "category" | "englishTitle">[];
  categories: { id: string; label: string; domain: DomainId }[];
  selected: string[];
  /** 영역을 고른 상태라면 비교하기로 넘어갈 때도 그 선택을 지킵니다. */
  domain?: "frontend" | "backend";
}

const MIN = 2;
const MAX = 3;

/**
 * 2~3개를 직접 골라 비교합니다.
 *
 * 선택 결과는 URL(`?pick=`)로 옮겨 가므로 서버에서 렌더링되고, 링크를 그대로
 * 공유할 수 있습니다. 클라이언트에서 하는 일은 고르는 동안의 상태 관리뿐입니다.
 */
export function ComparePicker({ items, categories, selected, domain }: ComparePickerProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>(selected);

  // 뒤로 가기나 프리셋 링크로 URL의 선택이 바뀌면 체크 상태도 따라갑니다.
  // effect 대신 렌더 중에 비교해, 바뀐 값이 같은 렌더에 반영되게 합니다.
  const selectedKey = selected.join(",");
  const [syncedKey, setSyncedKey] = React.useState(selectedKey);
  if (syncedKey !== selectedKey) {
    setSyncedKey(selectedKey);
    setPicked(selected);
  }

  const dirty = picked.join(",") !== selectedKey;
  const canCompare = picked.length >= MIN && picked.length <= MAX;

  function toggle(slug: string) {
    setPicked((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= MAX) return prev; // 3개를 넘기지 않습니다.
      return [...prev, slug];
    });
  }

  function submit() {
    if (!canCompare) return;
    if (!dirty) {
      window.location.hash = "result";
      return;
    }
    const qs = new URLSearchParams({ pick: picked.join(",") });
    if (domain) qs.set("domain", domain);
    router.push(`/compare?${qs.toString()}#result`);
  }

  const full = picked.length >= MAX;
  const needle = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      categories.some((cat) => cat.id === item.category) &&
      `${item.title} ${item.englishTitle}`.toLowerCase().includes(needle),
  );

  return (
    <Card padding="smUp">
      <SearchField
        aria-label="비교할 아키텍처 검색"
        placeholder="주제 이름으로 검색"
        value={query}
        onValueChange={setQuery}
      />
      <div className="my-4 flex flex-wrap items-center gap-2">
        <span role="status" className="text-sm text-fg-muted">
          {picked.length
            ? `${picked.length}개 선택 · 최대 ${MAX}개`
            : "비교할 주제를 2~3개 선택하세요."}
        </span>
        {picked.map((slug) => {
          const title = items.find((item) => item.slug === slug)?.title;
          return (
            <button
              key={slug}
              type="button"
              aria-label={`${title} 선택 해제`}
              onClick={() => toggle(slug)}
              className="inline-flex items-center gap-1 rounded-lg bg-accent-subtle px-3 py-1.5 text-left text-sm font-medium text-accent"
            >
              {title} <X className="size-4 shrink-0" aria-hidden />
            </button>
          );
        })}
      </div>
      {visible.length === 0 && (
        <p className="border-t border-border pt-4 text-sm text-fg-muted">
          일치하는 주제가 없습니다. 검색어나 영역을 바꿔 보세요.
        </p>
      )}
      <div className={domain ? "" : "grid items-start gap-5 md:grid-cols-2"}>
        {(["frontend", "backend"] as const).map((scope) => {
          const groups = categories
            .filter((cat) => cat.domain === scope)
            .map((cat) => ({
              ...cat,
              inCat: visible.filter((item) => item.category === cat.id),
            }))
            .filter((group) => group.inCat.length > 0);
          if (!groups.length) return null;
          const { Icon, label } = DOMAIN_META[scope];
          return (
            <div key={scope}>
              {!domain && (
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Icon className="size-4 text-accent" aria-hidden />
                  {label}
                </h3>
              )}
              <div className="divide-y divide-border rounded-lg border border-border">
                {groups.map(({ id, label, inCat }) => {
                  const count = inCat.filter((item) => picked.includes(item.slug)).length;
                  const chips = (
                    <div className="flex flex-wrap gap-2">
                      {inCat.map((item) => {
                        const on = picked.includes(item.slug);
                        return (
                          <ToggleChip
                            key={item.slug}
                            pressed={on}
                            disabled={!on && full}
                            onClick={() => toggle(item.slug)}
                            className="text-left"
                          >
                            {on && <Check aria-hidden />}
                            {item.title}
                          </ToggleChip>
                        );
                      })}
                    </div>
                  );
                  if (needle) {
                    return (
                      <fieldset key={id} className="min-w-0 p-3.5">
                        <legend className="float-left mb-2 w-full text-sm font-semibold text-fg-muted">
                          {label}
                        </legend>
                        {chips}
                      </fieldset>
                    );
                  }
                  return (
                    <details key={id} className="group" name={`category-${scope}`}>
                      <summary className="flex list-none items-center gap-2 px-4 py-3 text-sm font-semibold hover:text-accent group-open:text-accent">
                        {label}
                        <span className="text-xs font-normal text-fg-subtle">
                          {inCat.length}개
                        </span>
                        {count > 0 && (
                          <span className="text-xs text-accent">{count}개 선택</span>
                        )}
                        <ChevronDown
                          className="ml-auto size-4 shrink-0 transition-transform group-open:rotate-180"
                          aria-hidden
                        />
                      </summary>
                      <div className="px-4 pb-4">{chips}</div>
                    </details>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-0 mt-5 flex flex-wrap items-center gap-2 border-t border-border bg-bg-elevated py-3">
        <Button variant="primary" onClick={submit} disabled={!canCompare}>
          {!canCompare ? "비교하기" : dirty ? `${picked.length}개 비교하기` : "비교 결과 보기"}
        </Button>
        {picked.length > 0 && (
          <Button variant="ghost" onClick={() => setPicked([])}>
            <RotateCcw aria-hidden />
            선택 해제
          </Button>
        )}
      </div>
    </Card>
  );
}
