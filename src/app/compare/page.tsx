import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { BY_SLUG, SUMMARIES, hrefForSlug } from "@/content/architectures";
import { CATEGORIES } from "@/content/taxonomy";
import { COMPARISONS, buildAdHoc, findPreset } from "@/content/comparisons";
import { overviews } from "@/content/comparisons/overview";
import { nodeIcons } from "@/components/diagram/nodeIcons";
import { SAME_REQUIREMENT } from "@/content/comparisons/same-requirement";
import { SAME_SCREEN } from "@/content/comparisons/same-requirement-frontend";
import { highlight } from "@/lib/shiki";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/architecture/Section";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import {
  DOMAIN_META,
  DomainFilterNav,
  domainHref,
  parseDomainParam,
  type DomainFilter,
} from "@/components/DomainFilter";
import { ComparePanels } from "./ComparePanels";
import { ComparePicker } from "./ComparePicker";
import { ComparisonView, type ViewModel } from "./ComparisonView";
import { SameRequirement, type PreparedVariant } from "./SameRequirement";

export const metadata: Metadata = {
  title: "아키텍처 비교",
  description:
    "레이어드와 헥사고날, 상태 끌어올리기와 중앙 스토어, 마이크로 프론트엔드와 모노레포처럼 자주 혼동되는 아키텍처를 축을 맞춰 비교합니다. 2~3개를 직접 골라 볼 수 있고, 같은 요구사항을 다섯 가지 백엔드 구조로, 같은 화면을 네 가지 프론트엔드 구조로 구현한 코드도 함께 봅니다.",
  alternates: { canonical: "/compare" },
};

const COMPARABILITY_TONE = {
  "same-level": "good",
  partial: "info",
  "different-level": "warn",
} as const;

const COMPARABILITY_LABEL = {
  "same-level": "비교 가능",
  partial: "부분적으로 비교 가능",
  "different-level": "직접 비교하기 어려움",
} as const;

/** 두 가지 선택(비교 대상·영역)을 모두 지키는 링크를 만듭니다. */
function hrefFor(picked: string[], domain: DomainFilter) {
  return domainHref("/compare", domain, {
    pick: picked.length > 0 ? picked.join(",") : undefined,
  });
}

function parsePick(raw: string | string[] | undefined): string[] {
  if (!raw) return [];
  const value = Array.isArray(raw) ? raw.join(",") : raw;
  const slugs = value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => BY_SLUG.has(s));
  // 중복을 없애고 3개까지만 받습니다.
  return [...new Set(slugs)].slice(0, 3);
}

function toModel(picked: string[]): ViewModel | null {
  const preset = findPreset(picked);
  const labels = Object.fromEntries(picked.map((s) => [s, BY_SLUG.get(s)!.title]));

  if (preset) {
    const adhoc = buildAdHoc(preset.slugs);
    return {
      title: preset.title,
      question: preset.question,
      slugs: preset.slugs,
      labels: Object.fromEntries(preset.slugs.map((s) => [s, BY_SLUG.get(s)!.title])),
      situation: preset.situation,
      comparability: preset.comparability,
      comparabilityNote: preset.comparabilityNote,
      rows: preset.rows,
      decide: preset.decide,
      confusion: preset.confusion,
      combinations: adhoc?.combinations,
    };
  }

  const adhoc = buildAdHoc(picked);
  if (!adhoc) return null;

  return {
    title: adhoc.architectures.map((a) => a.title).join(" vs "),
    slugs: picked,
    labels,
    comparability: adhoc.comparability,
    comparabilityNote: adhoc.comparabilityNote,
    rows: adhoc.rows,
    combinations: adhoc.combinations,
  };
}

type RawVariant = (typeof SAME_REQUIREMENT)["variants"][number];

async function prepareVariants(
  source: readonly RawVariant[],
  lang: string,
): Promise<PreparedVariant[]> {
  return Promise.all(
    source.map(async (v) => ({
      slug: v.slug,
      href: hrefForSlug(v.slug),
      overview: overviews[v.slug],
      label: v.label,
      framing: v.framing,
      placements: v.placements,
      entry: v.entry,
      raw: v.code,
      html: await highlight(v.code, lang),
      tell: v.tell,
      changeNotify: v.changeNotify,
      changeAsync: v.changeAsync,
      strength: v.strength,
      cost: v.cost,
    })),
  );
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const picked = parsePick(params.pick);
  const domain = parseDomainParam(params.domain);
  const model = picked.length >= 2 ? toModel(picked) : null;

  const currentPreset = findPreset(picked);
  const presets = COMPARISONS.filter((c) => domain === "all" || c.domain === domain);
  const pickerCategories = CATEGORIES.filter((c) => domain === "all" || c.domain === domain);

  /*
   * 링크를 받아 들어온 경우, 고른 항목이 지금 걸러 둔 영역 밖일 수 있습니다.
   * 결과는 그대로 보여 주되(사용자가 직접 요청한 것이므로), 아래 고르기 칸에
   * 그 항목이 안 보이는 이유를 밝힙니다.
   */
  const outsideFilter =
    domain !== "all" && picked.filter((slug) => BY_SLUG.get(slug)!.domain !== domain);
  const [variants, screenVariants] = await Promise.all([
    domain === "frontend" ? null : prepareVariants(SAME_REQUIREMENT.variants, "javascript"),
    domain === "backend" ? null : prepareVariants(SAME_SCREEN.variants, SAME_SCREEN.lang),
  ]);

  return (
    <PageShell id="compare">
      <PageHeader
        eyebrow={
          <>
            <GitCompareArrows aria-hidden />
            판단 연습 · {COMPARISONS.length}가지 조합
          </>
        }
        title="아키텍처 비교"
        lead="고민 중인 질문을 골라 구조의 차이와 선택 기준을 확인해 보세요."
      />
      <ComparePanels
        key={picked.join(",")}
        initial={model ? "result" : picked.length ? "picker" : "presets"}
        result={
          model ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-accent">
                  비교 항목 {model.rows.length}개
                  {model.decide?.length ? ` · 선택 기준 ${model.decide.length}개` : ""}
                </p>
                <Button variant="ghost" size="sm" asChild>
                  <Link href={hrefFor([], domain)}>
                    <X aria-hidden />
                    비교 닫기
                  </Link>
                </Button>
              </div>
              <ComparisonView model={model} />
              {outsideFilter && outsideFilter.length > 0 ? (
                <Callout tone="info" className="mt-3">
                  다른 영역에서 선택한 주제도 비교에 포함했습니다.{" "}
                  {outsideFilter.map((slug) => BY_SLUG.get(slug)!.title).join(", ")}.{" "}
                  <Link
                    href={hrefFor(picked, "all")}
                    scroll={false}
                    className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                  >
                    전체로 보기
                  </Link>
                </Callout>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="primary" asChild>
                  <a href="#picker">비교 대상 변경</a>
                </Button>
                <Button asChild>
                  <a href="#presets">다른 조합 보기</a>
                </Button>
              </div>
            </>
          ) : null
        }
        presets={
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">어떤 점이 궁금한가요?</h2>
              <DomainFilterNav
                current={domain}
                counts={{
                  all: COMPARISONS.length,
                  frontend: COMPARISONS.filter((c) => c.domain === "frontend").length,
                  backend: COMPARISONS.filter((c) => c.domain === "backend").length,
                }}
                hrefFor={(d) => `${hrefFor(picked, d)}#presets`}
              />
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {(["frontend", "backend"] as const).map((scope) => {
                const items = presets.filter((c) => c.domain === scope);
                if (items.length === 0) return null;
                const { Icon, label } = DOMAIN_META[scope];
                return (
                  <Card key={scope} className={domain === "all" ? "" : "lg:col-span-2"}>
                    <h3 className="flex items-center gap-2 border-b border-border px-4 py-3 font-semibold">
                      <Icon className="size-4 text-accent" aria-hidden />
                      {label}
                      <span className="text-sm font-normal text-fg-subtle">{items.length}개</span>
                    </h3>
                    <ul className="divide-y divide-border">
                      {items.map((c) => {
                        const active = c.id === currentPreset?.id;
                        const TopicIcon = nodeIcons[overviews[c.slugs[0]].sketch.parts[1][0]];
                        const linkContent = (
                          <>
                            <span
                              className={
                                scope === "frontend"
                                  ? "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--d-inbound-bg)] text-[var(--d-inbound)]"
                                  : "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--d-core-bg)] text-[var(--d-core)]"
                              }
                            >
                              <TopicIcon size={18} aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold leading-snug group-hover:text-accent">
                                {c.question}
                              </span>
                              <span className="mt-1 block text-sm leading-normal text-fg-muted">
                                {c.slugs.map((slug) => overviews[slug].label).join(" vs ")}
                              </span>
                              {c.comparability !== "same-level" && (
                                <Badge className="mt-2" tone={COMPARABILITY_TONE[c.comparability]}>
                                  {COMPARABILITY_LABEL[c.comparability]}
                                </Badge>
                              )}
                            </span>
                            <ArrowRight
                              className="mt-1 size-4 shrink-0 text-accent transition-transform group-hover:translate-x-1"
                              aria-hidden
                            />
                          </>
                        );
                        const linkClass =
                          "group flex items-start gap-3 p-4 transition-colors hover:bg-accent-subtle";
                        return (
                          <li key={c.id}>
                            {active ? (
                              <a
                                href="#result"
                                className={`${linkClass} bg-accent-subtle`}
                                aria-current="true"
                              >
                                {linkContent}
                              </a>
                            ) : (
                              <Link
                                href={`${hrefFor(c.slugs, domain)}#result`}
                                className={linkClass}
                              >
                                {linkContent}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                );
              })}
            </div>
          </>
        }
        picker={
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">직접 골라서 비교하기</h2>
              <DomainFilterNav current={domain} hrefFor={(d) => `${hrefFor(picked, d)}#picker`} />
            </div>
            <ComparePicker
              items={SUMMARIES.map(({ slug, title, category, englishTitle }) => ({
                slug,
                title,
                category,
                englishTitle,
              }))}
              categories={pickerCategories.map(({ id, label, domain }) => ({
                id,
                label,
                domain,
              }))}
              selected={picked}
              domain={domain === "all" ? undefined : domain}
            />
            {picked.length >= 2 && !model ? (
              <p className="mt-3 text-sm text-[var(--warn)]">
                선택한 항목을 찾지 못했습니다. 다시 골라 주세요.
              </p>
            ) : null}
          </>
        }
        backend={
          variants ? (
            <Section
              id="same-requirement"
              title={SAME_REQUIREMENT.title}
              lead="주문 처리 구조에 따라 알림 코드를 어디서 고치는지 비교해 보세요."
            >
              <SameRequirement
                key="backend"
                requirement={SAME_REQUIREMENT.requirement}
                why={SAME_REQUIREMENT.why}
                caveat={SAME_REQUIREMENT.caveat}
                variants={variants}
                closing={SAME_REQUIREMENT.closing}
              />
            </Section>
          ) : null
        }
        frontend={
          screenVariants ? (
            <Section
              id="same-screen"
              title={SAME_SCREEN.title}
              lead="주문 목록과 필터를 어디에 두면 화면 변경이 쉬워질까요?"
            >
              <SameRequirement
                key="frontend"
                requirement={SAME_SCREEN.requirement}
                why={SAME_SCREEN.why}
                caveat={SAME_SCREEN.caveat}
                variants={screenVariants}
                closing={SAME_SCREEN.closing}
                entryLabel={SAME_SCREEN.entryLabel}
                changeALabel={SAME_SCREEN.changeALabel}
                changeBLabel={SAME_SCREEN.changeBLabel}
                closingHeading={SAME_SCREEN.closingHeading}
                langLabel={SAME_SCREEN.langLabel}
              />
            </Section>
          ) : null
        }
      />
    </PageShell>
  );
}
