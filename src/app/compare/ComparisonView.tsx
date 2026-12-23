import Link from "next/link";
import { hrefForSlug } from "@/content/architectures";
import { AlertTriangle, ArrowRight, CircleHelp, Layers, Link2, Scale } from "lucide-react";
import type { Comparability, ComparisonRow } from "@/content/comparisons";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ComparisonMatrix } from "./ComparisonMatrix";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import { overviews } from "@/content/comparisons/overview";
import { Card } from "@/components/ui/card";

export interface ViewModel {
  title: string;
  question?: string;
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
    label: "같은 기준으로 비교",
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
  const columns = model.slugs.map((slug) => ({
    slug,
    label: model.labels[slug],
    href: hrefForSlug(slug),
  }));
  const hasDecisions = !!model.decide?.length;
  const hasNotes = !!model.combinations?.length || !!model.confusion;

  return (
    <Card asChild>
      <section aria-labelledby="comparison-heading">
        <header className="p-2 min-[360px]:p-3.5 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>
              <Scale aria-hidden />
              {meta.label}
            </Badge>
            <a href="#picker" className="ml-auto text-sm font-medium text-accent hover:underline">
              비교 대상 변경
            </a>
          </div>
          <h2 id="comparison-heading" className="text-xl font-bold leading-snug sm:text-2xl">
            {model.question ?? model.title}
          </h2>
          <div
            className={`mt-4 grid gap-3 ${columns.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}
          >
            {columns.map(({ slug, label, href }) => {
              const { sketch, principle, label: short } = overviews[slug];
              return (
                <Link
                  key={slug}
                  href={href}
                  aria-label={label + " 상세"}
                  className="group grid min-w-0 content-start gap-2 rounded-xl border border-border px-1 py-3 min-[360px]:px-3 transition-colors hover:border-accent-border sm:grid-cols-[minmax(15rem,1fr)_1fr] sm:items-center lg:block"
                >
                  <h3 className="sm:col-span-2 flex items-center justify-between gap-1 font-bold text-accent group-hover:underline lg:mb-2">
                    {short} <ArrowRight aria-hidden size={16} />
                  </h3>
                  <ConceptStrip sketch={sketch} />
                  <p className="text-sm leading-relaxed max-[359px]:px-1.5 lg:mt-2">{principle}</p>
                </Link>
              );
            })}
          </div>

          <details className="mt-4 rounded-lg bg-bg-subtle px-3.5 py-2.5">
            <summary className="text-sm font-semibold text-accent">
              {model.situation ? "어떤 상황에서 비교하나요?" : "어디까지 비교할 수 있나요?"}
            </summary>
            {model.situation ? (
              <p className="mt-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
                <span className="font-semibold text-[var(--fg)]">상황 · </span>
                {model.situation}
              </p>
            ) : null}

            <div className="mt-3">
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
          </details>
        </header>
        {!hasDecisions && !hasNotes ? (
          <ComparisonMatrix rows={model.rows} title={model.title} columns={columns} />
        ) : (
          <Tabs defaultValue={hasDecisions ? "decide" : "matrix"}>
            <div className="px-2 pb-3 sm:px-5">
              <TabsList aria-label="비교 내용" className="flex w-full flex-wrap sm:w-fit">
                {hasDecisions && (
                  <TabsTrigger
                    className="flex-auto whitespace-nowrap px-1.5 sm:flex-none sm:px-4"
                    value="decide"
                  >
                    선택 기준
                  </TabsTrigger>
                )}
                <TabsTrigger
                  className="flex-auto whitespace-nowrap px-1.5 sm:flex-none sm:px-4"
                  value="matrix"
                >
                  비교표
                </TabsTrigger>
                {hasNotes && (
                  <TabsTrigger
                    className="flex-auto whitespace-nowrap px-1.5 sm:flex-none sm:px-4"
                    value="notes"
                  >
                    {model.confusion ? "조합과 오해" : "함께 쓰기"}
                  </TabsTrigger>
                )}
              </TabsList>
            </div>
            <TabsContent value="matrix" className="mt-0 border-t border-border">
              <ComparisonMatrix rows={model.rows} title={model.title} columns={columns} />
            </TabsContent>
            <TabsContent value="decide" className="mt-0">
              {/* 선택 기준 */}
              {model.decide && model.decide.length > 0 ? (
                <div className="border-t border-[var(--border)] p-5 sm:p-6">
                  <h3 className="mb-1 text-base font-semibold">내 상황에 맞는 선택</h3>
                  <p className="mb-4 text-sm text-[var(--fg-muted)]">
                    각 조건에 맞는 구조와 그 이유를 확인하세요.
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
            </TabsContent>
            <TabsContent value="notes" className="mt-0">
              {/* ── 함께 쓸 수 있는가 ─────────────────────────────── */}
              {model.combinations && model.combinations.length > 0 ? (
                <div className="border-t border-[var(--border)] p-5 sm:p-6">
                  <h3 className="mb-1 flex items-center gap-1.5 text-base font-semibold">
                    <Link2 className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
                    함께 쓸 수 있는가
                  </h3>
                  <p className="mb-4 text-sm text-[var(--fg-muted)]">
                    두 구조를 한 시스템에 적용할 때 각각 맡는 역할을 살펴보세요.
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
            </TabsContent>
          </Tabs>
        )}
      </section>
    </Card>
  );
}
