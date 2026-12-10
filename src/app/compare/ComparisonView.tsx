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
    <section
      aria-labelledby="comparison-heading"
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)]"
    >
      <header className="border-b border-[var(--border)] p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone={meta.tone}>
            <Scale aria-hidden />
            {meta.label}
          </Badge>
          {cols.map((slug) => (
            <Link
              key={slug}
              href={hrefForSlug(slug)}
              className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
            >
              {model.labels[slug]} 상세 →
            </Link>
          ))}
        </div>

        <h2 id="comparison-heading" className="text-2xl font-bold tracking-tight">
          {model.title}
        </h2>

        {model.situation ? (
          <p className="mt-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
            <span className="font-semibold text-[var(--fg)]">이런 상황에서 나옵니다 · </span>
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
          <p className="mt-2 text-[0.875rem] leading-relaxed text-[var(--fg-subtle)]">
            이 표는 점수를 매기거나 순위를 정하지 않습니다. 항목마다 잘 맞는 상황이
            다르고, 그 상황을 아는 것은 읽는 쪽이기 때문입니다.
          </p>
        </div>
      </header>

      {/* ── 비교 표 ───────────────────────────────────────── */}
      <div
        className="scrollbar-thin overflow-x-auto"
        role="region"
        aria-label={`${model.title} 비교 표. 가로로 스크롤할 수 있습니다.`}
        tabIndex={0}
      >
        <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            {model.title} 비교 표. 첫 열은 비교 축이고, 나머지 열은{" "}
            {cols.map((s) => model.labels[s]).join(", ")}에 대한 설명입니다. 각 칸은
            해당 아키텍처 상세 페이지에 쓰인 내용을 요약한 것입니다.
          </caption>
          <thead>
            <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-subtle)]">
              <th
                scope="col"
                className="w-[11rem] px-4 py-3 align-bottom text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]"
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
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {model.labels[slug]}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {model.rows.map((row) => (
              <tr
                key={row.axis}
                className="border-b border-[var(--border)] align-top last:border-0"
              >
                <th scope="row" className="px-4 py-4 text-sm font-semibold">
                  {row.axis}
                  <span className="mt-1 block text-[0.75rem] font-normal leading-relaxed text-[var(--fg-subtle)]">
                    {row.question}
                  </span>
                </th>
                {cols.map((slug) => {
                  const na = row.notApplicable?.[slug];
                  return (
                    <td
                      key={slug}
                      className="px-4 py-4 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]"
                    >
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
            점수가 아니라 조건입니다. 왼쪽이 지금 상황에 맞으면 오른쪽을 보세요.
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
            이 비교에서 가장 자주 생기는 오해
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
  );
}
