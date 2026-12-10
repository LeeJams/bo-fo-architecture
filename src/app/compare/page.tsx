import type { Metadata } from "next";
import Link from "next/link";
import { Scale } from "lucide-react";
import { BY_SLUG, SUMMARIES } from "@/content/architectures";
import { CATEGORIES } from "@/content/taxonomy";
import { COMPARISONS, buildAdHoc, findPreset } from "@/content/comparisons";
import { SAME_REQUIREMENT } from "@/content/comparisons/same-requirement";
import { SAME_SCREEN } from "@/content/comparisons/same-requirement-frontend";
import { highlight } from "@/lib/shiki";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/architecture/Section";
import {
  DOMAIN_META,
  DomainFilterNav,
  domainHref,
  parseDomainParam,
  type DomainFilter,
} from "@/components/DomainFilter";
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
  const labels = Object.fromEntries(
    picked.map((s) => [s, BY_SLUG.get(s)!.title]),
  );

  if (preset) {
    const adhoc = buildAdHoc(preset.slugs);
    return {
      title: preset.title,
      slugs: preset.slugs,
      labels: Object.fromEntries(
        preset.slugs.map((s) => [s, BY_SLUG.get(s)!.title]),
      ),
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

  const presets = COMPARISONS.filter(
    (c) => domain === "all" || c.domain === domain,
  );
  const pickerCategories = CATEGORIES.filter(
    (c) => domain === "all" || c.domain === domain,
  );

  /*
   * 링크를 받아 들어온 경우, 고른 항목이 지금 걸러 둔 영역 밖일 수 있습니다.
   * 결과는 그대로 보여 주되(사용자가 직접 요청한 것이므로), 아래 고르기 칸에
   * 그 항목이 안 보이는 이유를 밝힙니다.
   */
  const outsideFilter =
    domain !== "all" &&
    picked.filter((slug) => BY_SLUG.get(slug)!.domain !== domain);
  const variants = await prepareVariants(SAME_REQUIREMENT.variants, "javascript");
  const screenVariants = await prepareVariants(
    SAME_SCREEN.variants,
    SAME_SCREEN.lang,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">아키텍처 비교</h1>
        <p className="mt-3 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          이 페이지는 순위를 매기지 않습니다. 항목마다 잘 맞는 상황이 다르고, 그
          상황을 아는 것은 읽는 쪽이기 때문입니다. 대신 같은 질문을 양쪽에 던져
          무엇이 어떻게 다른지 나란히 보여 줍니다. 서로 다른 층위의 항목을
          고르면 점수를 매기는 대신 &ldquo;직접 비교하기 어려움&rdquo;이라고
          밝히고, 왜 그런지와 어떻게 함께 쓰이는지를 설명합니다. 아래에서 한쪽
          영역만 골라 보면 조합 목록과 고를 수 있는 항목, 코드 예시까지 그
          영역의 것만 남습니다.
        </p>

        <DomainFilterNav
          current={domain}
          counts={{
            all: COMPARISONS.length,
            frontend: COMPARISONS.filter((c) => c.domain === "frontend").length,
            backend: COMPARISONS.filter((c) => c.domain === "backend").length,
          }}
          hrefFor={(d) => hrefFor(picked, d)}
          className="mt-5"
        />
      </header>

      {/* ── 결과가 있으면 가장 먼저 보여 줍니다 ─────────────── */}
      {model ? (
        <div className="mb-10">
          <ComparisonView model={model} />
          {outsideFilter && outsideFilter.length > 0 ? (
            <p className="mt-3 rounded-[var(--radius)] border border-[var(--info-border)] bg-[var(--info-subtle)] px-4 py-3 text-[0.875rem] leading-relaxed">
              이 비교에는 지금 거른 영역 밖의 항목이 들어 있습니다 —{" "}
              {outsideFilter
                .map((slug) => BY_SLUG.get(slug)!.title)
                .join(", ")}
              . 결과는 그대로 보여 주지만, 아래 고르기 칸에는 나타나지 않습니다.{" "}
              <Link
                href={hrefFor(picked, "all")}
                scroll={false}
                className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
              >
                전체로 보기
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      {/* ── 미리 준비된 비교 ──────────────────────────────── */}
      <section aria-labelledby="presets-heading" className="mb-10">
        <h2 id="presets-heading" className="mb-1 text-xl font-semibold tracking-tight">
          자주 헷갈리는 조합
        </h2>
        <p className="mb-5 max-w-[44rem] text-[0.9375rem] leading-relaxed text-[var(--fg-muted)]">
          실무에서 실제로 질문이 되는 조합을 골라, 각 상세 페이지가 근거로 삼은
          자료에 맞춰 축을 세워 두었습니다.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {presets.map((c) => {
            const active = c.id === findPreset(picked)?.id;
            return (
              <li key={c.id}>
                <Link
                  href={hrefFor(c.slugs, domain)}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={`flex h-full flex-col rounded-[var(--radius-lg)] border p-4 transition-colors ${
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-subtle)]"
                      : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Scale className="size-4 shrink-0 text-[var(--fg-muted)]" aria-hidden />
                      {c.title}
                    </span>
                    <Badge tone={COMPARABILITY_TONE[c.comparability]}>
                      {COMPARABILITY_LABEL[c.comparability]}
                    </Badge>
                  </div>
                  <p className="text-[0.875rem] leading-relaxed text-[var(--fg-muted)]">
                    {c.situation}
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--fg-subtle)]">
                    {c.domain ? (
                      <span className="inline-flex items-center gap-1 font-medium">
                        {(() => {
                          const { label, Icon } = DOMAIN_META[c.domain];
                          return (
                            <>
                              <Icon className="size-3" aria-hidden />
                              {label}
                            </>
                          );
                        })()}
                      </span>
                    ) : null}
                    <span aria-hidden>·</span>
                    <span>
                      비교 축 {c.rows.length}개
                      {c.decide.length > 0
                        ? ` · 선택 기준 ${c.decide.length}개`
                        : ""}
                    </span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── 직접 고르기 ───────────────────────────────────── */}
      <section aria-labelledby="picker-heading" className="mb-12">
        <h2 id="picker-heading" className="sr-only">
          직접 골라서 비교하기
        </h2>
        <ComparePicker
          items={SUMMARIES}
          categories={pickerCategories.map((c) => ({
            id: c.id,
            label: c.label,
            short: c.short,
          }))}
          selected={picked}
          domain={domain === "all" ? undefined : domain}
        />
        {picked.length >= 2 && !model ? (
          <p className="mt-3 text-sm text-[var(--warn)]">
            선택한 항목을 찾지 못했습니다. 다시 골라 주세요.
          </p>
        ) : null}
      </section>

      {/* ── 같은 요구사항을 다른 구조로 (백엔드) ──────────── */}
      {domain !== "frontend" ? (
      <Section
        id="same-requirement"
        title={SAME_REQUIREMENT.title}
        lead="표로 보는 차이와 코드로 보는 차이는 다릅니다. 아래는 똑같은 요구사항을 다섯 가지 구조로 구현한 것입니다."
      >
        <SameRequirement
          requirement={SAME_REQUIREMENT.requirement}
          why={SAME_REQUIREMENT.why}
          caveat={SAME_REQUIREMENT.caveat}
          variants={variants}
          closing={SAME_REQUIREMENT.closing}
        />
      </Section>
      ) : null}

      {/* ── 같은 화면을 다른 구조로 (프론트엔드) ──────────── */}
      {domain !== "backend" ? (
      <Section
        id="same-screen"
        title={SAME_SCREEN.title}
        lead="프론트엔드에서도 같은 질문이 반복됩니다. 아래는 똑같은 주문 관리 화면을 네 가지 구조로 구현한 것입니다."
      >
        <SameRequirement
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
      ) : null}
    </div>
  );
}
