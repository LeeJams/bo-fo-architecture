import Link from "next/link";
import { hrefForSlug } from "@/content/architectures";
import {
  AlertTriangle,
  ArrowRight,
  CircleHelp,
  Layers,
  Link2,
  Scale,
} from "lucide-react";
import type { Comparability, ComparisonRow } from "@/content/comparisons";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Card } from "@/components/ui/card";

export interface ViewModel {
  title: string;
  slugs: string[];
  labels: Record<string, string>;
  situation?: string;
  comparability: Comparability;
  comparabilityNote: string;
  rows: ComparisonRow[];
  decide?: { when: string; pick: string; why: string }[];
  confusion?: { claim: string; correction: string };
  combinations?: { from: string; to: string; note: string }[];
}

const COMPARABILITY: Record<
  Comparability,
  { label: string; tone: "good" | "warn" | "info"; heading: string }
> = {
  "same-level": {
    label: "같은 층위 — 비교 가능",
    tone: "good",
    heading: "같은 질문에 대한 서로 다른 답입니다",
  },
  partial: {
    label: "부분적으로 비교 가능",
    tone: "info",
    heading: "축을 맞춰 볼 수는 있지만 대체 관계는 아닙니다",
  },
  "different-level": {
    label: "직접 비교하기 어려움",
    tone: "warn",
    heading: "직접 비교하기 어려움",
  },
};

export function ComparisonView({ model }: { model: ViewModel }) {
  const meta = COMPARABILITY[model.comparability];
  const cols = model.slugs;

  return (
    <Card asChild>
      <section aria-labelledby="comparison-heading">
      <header className="border-b border-[var(--border)] p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone={meta.tone}>
            <Scale aria-hidden />
            {meta.label}
          </Badge>
          <a href="#picker" className="ml-auto text-sm font-medium text-accent hover:underline">비교 대상 변경</a>
        </div>
        <h2 id="comparison-heading" className="text-xl font-bold leading-snug sm:text-2xl">
          {model.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {cols.map((slug) => (
            <Chip key={slug} size="sm" asChild>
              <Link href={hrefForSlug(slug)}>
                {model.labels[slug]} 상세
                <ArrowRight aria-hidden />
              </Link>
            </Chip>
          ))}
        </div>

        {model.situation ? (
          <p className="mt-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
            <span className="font-semibold text-[var(--fg)]">상황 · </span>
            {model.situation}
          </p>
        ) : null}

        <div
          className={
            model.comparability === "different-level"
              ? "mt-4 rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-4"
              : "mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4"
          }
        >
          <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
            {model.comparability === "different-level" ? (
              <AlertTriangle className="size-4 shrink-0 text-[var(--warn)]" aria-hidden />
            ) : (
              <Layers className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
            )}
            {meta.heading}
          </p>
          <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
            {model.comparabilityNote}
          </p>
        </div>
      </header>

      {/* ── 비교 표 ───────────────────────────────────────── */}
      <div>
        <table className="block w-full table-fixed border-collapse text-left text-sm md:table">
          <caption className="sr-only">
            {model.title} 비교 표. 첫 열은 비교 축이고, 나머지 열은{" "}
            {cols.map((s) => model.labels[s]).join(", ")}에 대한 설명입니다. 각 칸은
            해당 아키텍처 상세 페이지에 쓰인 내용을 요약한 것입니다.
          </caption>
          <thead className="sr-only md:not-sr-only md:sticky md:top-14 md:z-10 md:shadow-sm">
            <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]">
              <th
                scope="col"
                className="w-1/5 px-4 py-3 align-bottom text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]"
              >
                비교 축
              </th>
              {cols.map((slug) => (
                <th
                  key={slug}
                  scope="col"
                  className="px-4 py-3 align-bottom text-sm font-semibold"
                >
                  <Link
                    href={hrefForSlug(slug)}
                    className="hidden transition-colors hover:text-accent md:inline"
                  >
                    {model.labels[slug]}
                  </Link>
                  <span className="md:hidden">{model.labels[slug]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {model.rows.map((row) => (
              <tr
                key={row.axis}
                className="block border-b border-border pb-3 align-top last:border-0 md:table-row md:pb-0"
              >
                <th scope="row" className="block bg-bg-subtle px-5 py-3 font-semibold md:table-cell md:px-4 md:py-4">
                  {row.axis}
                  <span className="mt-1 block text-xs font-normal leading-relaxed text-[var(--fg-subtle)]">
                    {row.question}
                  </span>
                </th>
                {cols.map((slug) => {
                  const na = row.notApplicable?.[slug];
                  return (
                    <td
                      key={slug}
                      className="block px-5 py-2.5 leading-relaxed text-fg-muted md:table-cell md:px-4 md:py-4"
                    >
                      <span aria-hidden className="block font-semibold text-accent md:hidden">
                        {model.labels[slug]}
                      </span>
                      {na ? (
                        <span className="text-[var(--fg-subtle)]">
                          <span className="font-medium text-[var(--warn)]">
                            해당 없음 ·{" "}
                          </span>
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

      {/* ── 선택 기준 ─────────────────────────────────────── */}
      {model.decide && model.decide.length > 0 ? (
        <div className="border-t border-[var(--border)] p-5 sm:p-6">
          <h3 className="mb-1 text-base font-semibold">어느 쪽을 고를까</h3>
          <p className="mb-4 text-sm text-[var(--fg-muted)]">
            지금 상황과 비슷한 조건에서 어떤 구조가 적합한지 살펴보세요.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {model.decide.map((d) => (
              <li
                key={d.when}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-4"
              >
                <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {d.when}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)]">
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                  {d.pick}
                </p>
                <p className="mt-1.5 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  {d.why}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* ── 함께 쓸 수 있는가 ─────────────────────────────── */}
      {model.combinations && model.combinations.length > 0 ? (
        <div className="border-t border-[var(--border)] p-5 sm:p-6">
          <h3 className="mb-1 flex items-center gap-1.5 text-base font-semibold">
            <Link2 className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
            함께 쓸 수 있는가
          </h3>
          <p className="mb-4 text-sm text-[var(--fg-muted)]">
            각 상세 페이지가 서로에 대해 밝힌 관계입니다. 하나를 고르면 다른 하나를
            버려야 하는지 여기서 확인할 수 있습니다.
          </p>
          <ul className="space-y-2">
            {model.combinations.map((c, i) => (
              <li
                key={`${c.from}-${c.to}-${i}`}
                className="rounded-[var(--radius)] border border-[var(--border)] p-3.5 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
              >
                <span className="font-semibold text-[var(--fg)]">
                  {c.from} → {c.to}
                </span>
                <span className="mx-1.5 text-[var(--fg-subtle)]">·</span>
                {c.note}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* ── 자주 생기는 오해 ──────────────────────────────── */}
      {model.confusion ? (
        <div className="border-t border-[var(--border)] p-5 sm:p-6">
          <h3 className="mb-3 flex items-center gap-1.5 text-base font-semibold">
            <CircleHelp className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
            헷갈리기 쉬운 점
          </h3>
          <div className="rounded-[var(--radius)] border border-[var(--warn-border)] bg-[var(--warn-subtle)] p-4">
            <p className="mb-2 text-sm font-semibold">
              <span className="text-[var(--warn)]">&ldquo;</span>
              {model.confusion.claim}
              <span className="text-[var(--warn)]">&rdquo;</span>
            </p>
            <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
              {model.confusion.correction}
            </p>
          </div>
        </div>
      ) : null}
      </section>
    </Card>
  );
}
