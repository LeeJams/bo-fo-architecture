"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ComparisonRow } from "@/content/comparisons";

export function ComparisonMatrix({
  rows,
  title,
  columns,
}: {
  rows: ComparisonRow[];
  title: string;
  columns: { slug: string; label: string; href: string }[];
}) {
  const [axis, setAxis] = useState(-1);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-3 sm:px-5">
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold">
          <span className="hidden shrink-0 sm:block">비교 기준</span>
          <select
            aria-label="비교 기준"
            className="min-w-0 w-full max-w-72 rounded-lg border border-border bg-bg-elevated px-2 py-2 text-sm"
            value={axis}
            onChange={(e) => setAxis(Number(e.target.value))}
          >
            <option value={-1}>전체 기준 ({rows.length}개)</option>
            {rows.map((row, i) => (
              <option key={row.axis} value={i}>
                {i + 1}. {row.axis}
              </option>
            ))}
          </select>
        </label>
        <div className="flex shrink-0 gap-1">
          {[-1, 1].map((direction) => {
            const previous = direction === -1;
            const Icon = previous ? ChevronLeft : ChevronRight;
            return (
              <button
                type="button"
                key={direction}
                aria-label={previous ? "이전 기준" : "다음 기준"}
                className="grid size-10 place-items-center rounded-lg border border-border text-accent hover:bg-accent-subtle disabled:text-fg-subtle disabled:opacity-40"
                disabled={previous ? axis < 0 : axis === rows.length - 1}
                onClick={() => setAxis(axis + direction)}
              >
                <Icon size={18} aria-hidden />
              </button>
            );
          })}
        </div>
        <span className="sr-only" role="status">
          {axis === -1 ? "전체 기준" : rows[axis].question}
        </span>
      </div>
      <table className="block w-full table-fixed border-collapse text-left text-sm md:table">
        <caption className="sr-only">
          {title} 비교 표. 첫 열은 비교 축이고, 나머지 열은 {columns.map((c) => c.label).join(", ")}
          에 대한 설명입니다. 각 칸은 해당 아키텍처 상세 페이지에 쓰인 내용을 요약한 것입니다.
        </caption>
        <thead className="sr-only md:not-sr-only md:sticky md:top-[3.75rem] md:z-10 md:shadow-sm">
          <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]">
            <th
              scope="col"
              className="w-1/5 px-4 py-3 align-bottom text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]"
            >
              비교 축
            </th>
            {columns.map(({ slug, label, href }) => (
              <th key={slug} scope="col" className="px-4 py-3 align-bottom text-sm font-semibold">
                <Link href={href} className="hidden transition-colors hover:text-accent md:inline">
                  {label}
                </Link>
                <span className="md:hidden">{label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {(axis === -1 ? rows : [rows[axis]]).map((row) => (
            <tr
              key={row.axis}
              className="block border-b border-border pb-3 align-top last:border-0 md:table-row md:pb-0"
            >
              <th
                scope="row"
                className="block bg-bg-subtle px-5 py-3 font-semibold md:table-cell md:px-4 md:py-4"
              >
                {row.axis}
                <span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--fg-subtle)]">
                  {row.question}
                </span>
              </th>
              {columns.map(({ slug, label }) => {
                const na = row.notApplicable?.[slug];
                return (
                  <td
                    key={slug}
                    className="block px-5 py-2.5 leading-relaxed text-fg-muted md:table-cell md:px-4 md:py-4"
                  >
                    <span aria-hidden className="block font-semibold text-accent md:hidden">
                      {label}
                    </span>
                    {na ? (
                      <span className="text-[var(--fg-subtle)]">
                        <span className="font-medium text-[var(--warn)]">해당 없음 · </span>
                        {na}
                      </span>
                    ) : (
                      (row.values[slug] ?? "—")
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
