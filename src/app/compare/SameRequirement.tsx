"use client";

import Link from "next/link";
import { ConceptStrip } from "@/components/study/ConceptStrip";
import type { Sketch } from "@/content/glossary/illustrations";
import {
  ArrowRightLeft,
  Eye,
  FolderTree,
  MoveRight,
  Split,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { CodeSurface } from "@/components/code/CodeSurface";

export interface PreparedVariant {
  slug: string;
  href: string;
  overview: { sketch: Sketch };
  label: string;
  framing: string;
  placements: { where: string; what: string }[];
  entry: string;
  html: string;
  raw: string;
  tell: string;
  changeNotify: string;
  changeAsync: string;
  strength: string;
  cost: string;
}

interface SameRequirementProps {
  requirement: string;
  why: string;
  caveat: string;
  variants: PreparedVariant[];
  closing: { question: string; answer: string }[];
  /** 아래 라벨들은 백엔드판 기본값을 쓰고, 프론트엔드판에서만 바꿔 넘깁니다. */
  entryLabel?: string;
  changeALabel?: string;
  changeBLabel?: string;
  closingHeading?: string;
  langLabel?: string;
}

function inline(value: string) {
  return value.split(/(`[^`]+`)/g).map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded bg-bg-inset px-1 text-[0.91em] [overflow-wrap:anywhere]">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

export function SameRequirement({
  requirement,
  why,
  caveat,
  variants,
  closing,
  entryLabel = "요청이 흐르는 길",
  changeALabel = "알림을 이메일에서 카카오톡으로 바꾸면",
  changeBLabel = "알림을 주문 처리에서 떼어 내려면",
  closingHeading = "다섯을 한 줄로 정리하면",
  langLabel = "javascript",
}: SameRequirementProps) {
  return (
    <div>
      <div className="mb-5 rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-4 sm:p-5">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
          공통 요구사항
        </p>
        <p className="text-[0.9375rem] font-medium leading-relaxed">{inline(requirement)}</p>
      </div>

      <details className="mb-4">
        <summary className="mb-2 w-fit text-sm font-medium text-accent">예제의 전제와 범위</summary>
        <p className="mb-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          {inline(why)}
        </p>
        <p className="mb-6 max-w-[44rem] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
          {inline(caveat)}
        </p>
      </details>
      <details className="mb-5 rounded-xl border border-border bg-bg-elevated">
        <summary className="px-4 py-3 font-semibold text-accent">
          요구사항이 바뀌면 어디를 고칠까?
        </summary>
        <Tabs variant="card" defaultValue="changeNotify" className="px-3 pb-2 sm:px-4">
          <TabsList aria-label="변경할 요구사항">
            <TabsTrigger value="changeNotify">{changeALabel}</TabsTrigger>
            <TabsTrigger value="changeAsync">{changeBLabel}</TabsTrigger>
          </TabsList>
          {(["changeNotify", "changeAsync"] as const).map((key) => (
            <TabsContent key={key} value={key}>
              <dl className="divide-y divide-border">
                {variants.map((v) => (
                  <div
                    key={v.slug}
                    className="grid gap-1 py-3 text-sm leading-relaxed sm:grid-cols-[9rem_1fr]"
                  >
                    <dt className="font-semibold">{v.label}</dt>
                    <dd className="text-fg-muted">{inline(v[key])}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
          ))}
        </Tabs>
      </details>

      <Tabs defaultValue={variants[0].slug}>
        <TabsList aria-label="구조별 코드" className="flex max-w-full flex-wrap">
          {variants.map((v) => (
            <TabsTrigger key={v.slug} value={v.slug}>
              {v.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {variants.map((v) => (
          <TabsContent key={v.slug} value={v.slug}>
            <div className="space-y-5">
              <div className="grid items-center gap-3 rounded-xl border border-border bg-bg-elevated p-3 sm:p-4 md:grid-cols-[minmax(17rem,2fr)_3fr] md:gap-5">
                <ConceptStrip sketch={v.overview.sketch} />
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                    <Split className="size-4 shrink-0 text-[var(--accent)]" aria-hidden />이 구조가
                    요구사항을 보는 방식
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {inline(v.framing)}
                  </p>
                  <Link
                    href={v.href}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    {v.label} 상세 페이지
                    <MoveRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <FolderTree className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
                  파일별 역할
                </h4>
                <dl className="divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)]">
                  {v.placements.map((p) => (
                    <div key={p.where} className="grid gap-1 p-3 sm:grid-cols-[18rem_1fr] sm:gap-4">
                      <dt className="font-mono text-xs [overflow-wrap:anywhere] text-[var(--accent)]">
                        {p.where}
                      </dt>
                      <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                        {inline(p.what)}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2.5 text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                  <span className="font-semibold text-[var(--fg)]">{entryLabel} · </span>
                  {inline(v.entry)}
                </p>
              </div>

              <CodeSurface
                html={v.html}
                raw={v.raw}
                filename={`${v.label} — 같은 요구사항`}
                langLabel={langLabel}
              />

              <div className="rounded-[var(--radius)] border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-4">
                <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)]">
                  <Eye className="size-4 shrink-0" aria-hidden />
                  구조가 드러나는 지점
                </p>
                <p className="text-[0.875rem] leading-relaxed">{inline(v.tell)}</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[var(--radius)] border border-[var(--border)] p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <ArrowRightLeft
                      className="size-4 shrink-0 text-[var(--fg-muted)]"
                      aria-hidden
                    />
                    {changeALabel}
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {inline(v.changeNotify)}
                  </p>
                </div>
                <div className="rounded-[var(--radius)] border border-[var(--border)] p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <ArrowRightLeft
                      className="size-4 shrink-0 text-[var(--fg-muted)]"
                      aria-hidden
                    />
                    {changeBLabel}
                  </p>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {inline(v.changeAsync)}
                  </p>
                </div>
                <div className="rounded-[var(--radius)] border border-[var(--good-border)] bg-[var(--good-subtle)] p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--good)]">
                    <ThumbsUp className="size-4 shrink-0" aria-hidden />이 구조가 강한 지점
                  </p>
                  <p className="text-[0.875rem] leading-relaxed">{inline(v.strength)}</p>
                </div>
                <div className="rounded-[var(--radius)] border border-[var(--bad-border)] bg-[var(--bad-subtle)] p-4">
                  <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--bad)]">
                    <ThumbsDown className="size-4 shrink-0" aria-hidden />이 구조가 치르는 비용
                  </p>
                  <p className="text-[0.875rem] leading-relaxed">{inline(v.cost)}</p>
                </div>
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>

      <Card tone="subtle" padding="md" className="mt-8">
        <h4 className="mb-4 text-base font-semibold">{closingHeading}</h4>
        <dl className="space-y-4">
          {closing.map((c) => (
            <div key={c.question}>
              <dt className="mb-1 text-sm font-semibold">{inline(c.question)}</dt>
              <dd className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                {inline(c.answer)}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
