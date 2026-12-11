"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, RotateCcw } from "lucide-react";
import type { ArchitectureSummary } from "@/content/architectures";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleChip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";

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
 * 칩 n 개를 한 줄에 최대 max 개씩 놓을 때, 마지막 줄에 하나만 남지 않도록
 * 열 수를 고릅니다. 필요한 줄 수를 먼저 구하고 그 줄 수로 다시 나누는 식이라,
 * 8개는 7+1 이 아니라 4+4 가 되고, 9개라면 7+2 가 아니라 5+4 가 됩니다.
 * max 개 이하인 묶음은 그대로 한 줄에 둡니다.
 *
 * 칩 너비는 글자 길이에 따라 제각각이라, 그냥 흘려보내면 어느 폭에서든
 * 마지막 줄에 하나만 남는 경우가 생깁니다. 열 수를 개수로 정해 두면 글자
 * 길이와 무관해집니다.
 */
function balancedColumns(n: number, max: number) {
  if (n <= max) return n;
  return Math.ceil(n / Math.ceil(n / max));
}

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
    <Card padding="smUp">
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
              {/* 좁은 화면에서는 그대로 흘려보내고, 한 줄에 여러 개가 들어가는
                 넓은 화면에서만 열 수를 정해 줄을 고르게 나눕니다. 칸은
                 max-content 라 칩이 늘어나지 않고 원래 너비를 지킵니다. */}
              <div
                className="flex flex-wrap gap-2 lg:grid lg:[grid-template-columns:repeat(var(--chip-cols),minmax(0,max-content))]"
                style={
                  {
                    "--chip-cols": balancedColumns(inCat.length, 7),
                  } as React.CSSProperties
                }
              >
                {inCat.map((item) => {
                  const on = picked.includes(item.slug);
                  const blocked = !on && full;
                  return (
                    <ToggleChip
                      key={item.slug}
                      pressed={on}
                      disabled={blocked}
                      onClick={() => toggle(item.slug)}
                    >
                      {on ? <Check aria-hidden /> : null}
                      {item.title}
                    </ToggleChip>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
        <Button
          variant="primary"
          onClick={submit}
          disabled={!canCompare || !dirty}
        >
          비교하기
        </Button>
        {picked.length > 0 ? (
          <Button variant="ghost" onClick={() => setPicked([])}>
            <RotateCcw aria-hidden />
            선택 해제
          </Button>
        ) : null}
        <Badge
          tone="neutral"
          className="ml-auto max-w-full whitespace-normal text-left"
        >
          카테고리가 다르면 &ldquo;직접 비교하기 어려움&rdquo;으로 안내합니다
        </Badge>
      </div>
    </Card>
  );
}
