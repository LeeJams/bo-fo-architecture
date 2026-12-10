"use client";

import * as React from "react";
import { CircleDot, FilePen, FileCheck2, Scale, TriangleAlert } from "lucide-react";
import type { ChangeScenario } from "@/content/types";
import { cn } from "@/lib/utils";

export function ChangeSimulator({ scenarios }: { scenarios: ChangeScenario[] }) {
  const [active, setActive] = React.useState(0);
  const scenario = scenarios[active];
  if (!scenario) return null;

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="요구사항 변경 상황"
        className="flex flex-wrap gap-2"
      >
        {scenarios.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "rounded-[var(--radius)] border px-3.5 py-2 text-left text-[0.875rem] font-medium leading-snug transition-colors",
              i === active
                ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--fg)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--fg-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]",
            )}
          >
            {s.trigger}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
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
      </div>
    </div>
  );
}
