"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ArchitectureSummary } from "@/content/architectures";
import { Badge } from "@/components/ui/badge";

interface ComparePickerProps {
  items: ArchitectureSummary[];
  categories: { id: string; label: string; short: string }[];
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
export function ComparePicker({
  items,
  categories,
  selected,
  domain,
}: ComparePickerProps) {
  const router = useRouter();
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
    const qs = new URLSearchParams({ pick: picked.join(",") });
    if (domain) qs.set("domain", domain);
    router.push(`/compare?${qs.toString()}`, { scroll: false });
  }

  const full = picked.length >= MAX;

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold">직접 골라서 비교하기</h3>
        <p
          className="text-sm text-[var(--fg-muted)]"
          aria-live="polite"
          role="status"
        >
          {picked.length === 0
            ? "2개 또는 3개를 선택하세요."
            : `${picked.length}개 선택됨${
                full ? " · 최대 3개까지 비교합니다" : ""
              }`}
          {domain ? " · 지금은 한 영역의 항목만 보입니다" : ""}
        </p>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const inCat = items.filter((i) => i.category === cat.id);
          if (inCat.length === 0) return null;
          return (
            <fieldset key={cat.id}>
              <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
                {cat.label}
              </legend>
              <div className="flex flex-wrap gap-2">
                {inCat.map((item) => {
                  const on = picked.includes(item.slug);
                  const blocked = !on && full;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => toggle(item.slug)}
                      aria-pressed={on}
                      disabled={blocked}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                        on
                          ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] font-medium text-[var(--accent)]"
                          : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]",
                        blocked && "cursor-not-allowed opacity-40 hover:border-[var(--border)]",
                      )}
                    >
                      {on ? <Check className="size-3.5 shrink-0" aria-hidden /> : null}
                      {item.title}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
        <button
          type="button"
          onClick={submit}
          disabled={!canCompare || !dirty}
          className={cn(
            "rounded-[var(--radius)] px-4 py-2 text-sm font-semibold transition-colors",
            canCompare && dirty
              ? "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              : "cursor-not-allowed bg-[var(--bg-inset)] text-[var(--fg-subtle)]",
          )}
        >
          비교하기
        </button>
        {picked.length > 0 ? (
          <button
            type="button"
            onClick={() => setPicked([])}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            선택 해제
          </button>
        ) : null}
        <Badge
          tone="neutral"
          className="ml-auto max-w-full whitespace-normal text-left"
        >
          카테고리가 다르면 &ldquo;직접 비교하기 어려움&rdquo;으로 안내합니다
        </Badge>
      </div>
    </div>
  );
}
