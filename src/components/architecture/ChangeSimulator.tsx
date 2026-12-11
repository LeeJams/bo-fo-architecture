"use client";

import { CircleDot, FilePen, FileCheck2, Scale, TriangleAlert } from "lucide-react";
import type { ChangeScenario } from "@/content/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cardVariants } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * 요구사항이 바뀌면 어디를 고치게 되는지 상황별로 보여 줍니다.
 *
 * 전에는 role="tablist" 와 role="tab" 만 손으로 붙어 있었습니다. 그 역할을
 * 쓰면 화면 낭독기는 좌우 화살표로 옮겨 다닐 수 있다고 안내하는데, 실제로는
 * 아무 일도 일어나지 않아 키보드만 쓰는 사람은 탭 사이를 이동할 수 없었습니다.
 * 이 사이트가 이미 쓰고 있는 Radix 탭으로 바꾸어 화살표·Home·End 이동과
 * aria-controls 연결을 함께 받습니다.
 */
export function ChangeSimulator({ scenarios }: { scenarios: ChangeScenario[] }) {
  const first = scenarios[0];
  if (!first) return null;

  return (
    <Tabs defaultValue={first.id} variant="card">
      <TabsList aria-label="요구사항 변경 상황">
        {scenarios.map((s) => (
          <TabsTrigger key={s.id} value={s.id}>
            {s.trigger}
          </TabsTrigger>
        ))}
      </TabsList>

      {scenarios.map((scenario) => (
      <TabsContent
        key={scenario.id}
        value={scenario.id}
        className={cn(cardVariants({ padding: "md" }), "space-y-4")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <section>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
              변경 전 구조
            </h4>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              {scenario.before}
            </p>
          </section>
          <section>
            <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
              <CircleDot className="size-3.5" aria-hidden />
              변경이 발생하는 지점
            </h4>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              {scenario.impactPoint}
            </p>
          </section>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-4">
            <h4 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--warn)]">
              <FilePen className="size-4" aria-hidden />
              수정해야 하는 곳
            </h4>
            <ul className="space-y-2.5">
              {scenario.touched.map((t) => (
                <li key={t.path}>
                  <code className="block font-mono text-xs text-[var(--fg)]">
                    {t.path}
                  </code>
                  <span className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {t.why}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[var(--radius)] border border-[var(--good-border)] bg-[var(--good-subtle)] p-4">
            <h4 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--good)]">
              <FileCheck2 className="size-4" aria-hidden />
              건드리지 않아도 되는 곳
            </h4>
            <ul className="space-y-2.5">
              {scenario.untouched.map((t) => (
                <li key={t.path}>
                  <code className="block font-mono text-xs text-[var(--fg)]">
                    {t.path}
                  </code>
                  <span className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {t.why}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] p-4">
          <h4 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--bad)]">
            <TriangleAlert className="size-4" aria-hidden />
            실제로는 함께 바뀔 수 있는 부분
          </h4>
          <p className="text-[0.875rem] leading-relaxed text-[var(--fg)]">
            {scenario.caveat}
          </p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
              변경 비용이 줄어드는 조건
            </h4>
            <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {scenario.condition}
            </p>
          </section>
          <section>
            <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]">
              <Scale className="size-3.5" aria-hidden />
              다른 구조와 비교하면
            </h4>
            <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {scenario.versus}
            </p>
          </section>
        </div>
      </TabsContent>
      ))}
    </Tabs>
  );
}
