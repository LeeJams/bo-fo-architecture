import Link from "next/link";
import { ArrowLeftRight, ArrowRight, Route, GitCompareArrows } from "lucide-react";
import { SUMMARIES } from "@/content/architectures";
import { COMPARISON_BY_ID } from "@/content/comparisons";
import { categoriesOfDomain, domainOf } from "@/content/taxonomy";
import type { DomainId } from "@/content/types";
import { DOMAIN_META } from "@/components/DomainFilter";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { overviews } from "@/content/comparisons/overview";
import { ArchitectureBrowser } from "./ArchitectureBrowser";

const CASES = {
  frontend: {
    question: "검색 조건과 주문 목록은 같은 곳에 저장할까요?",
    comparison: "state-placement",
    link: "상태 관리 방식 비교하기",
  },
  backend: {
    question: "결제 기능만 따로 배포하려면 어떻게 나눌까요?",
    comparison: "monolith-vs-modular-vs-microservices",
    link: "서비스를 나누는 방식 비교하기",
  },
};

export function ArchitectureIndex({ domain }: { domain: DomainId }) {
  const { label } = domainOf(domain);
  const { Icon } = DOMAIN_META[domain];
  const other = domainOf(domain === "frontend" ? "backend" : "frontend");
  const items = SUMMARIES.filter((item) => item.domain === domain).map(
    ({
      slug,
      title,
      domain,
      category,
      difficulty,
      concern,
      englishTitle,
      readingMinutes,
      haystack,
    }) => ({
      slug,
      title,
      domain,
      category,
      difficulty,
      concern,
      englishTitle,
      readingMinutes,
      haystack,
      overview: overviews[slug],
    }),
  );
  const example = CASES[domain];
  const preset = COMPARISON_BY_ID.get(example.comparison)!;

  return (
    <PageShell size="wide" className="py-6 sm:py-8">
      <div className="mb-5 grid items-center gap-3 md:grid-cols-[1.3fr_1fr] lg:gap-10">
        <PageHeader
          className="mb-0"
          eyebrow={
            <>
              <Icon aria-hidden />
              {categoriesOfDomain(domain).length}개 분류 · {items.length}개 주제
            </>
          }
          title={label}
          lead={
            <p className="text-sm leading-relaxed sm:text-base">
              {domain === "frontend"
                ? "주문 화면을 나누고 상태를 관리하는 방법부터 렌더링과 팀별 배포까지 살펴보세요."
                : "주문, 재고, 결제를 예로 코드의 의존 방향과 서비스 간 통신, 데이터 일관성을 살펴보세요."}
            </p>
          }
        >
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <Link
              href={`/paths?domain=${domain}`}
              className="inline-flex items-center gap-1.5 text-accent hover:underline"
            >
              <Route className="size-4" aria-hidden />
              학습 경로 보기
            </Link>
            <Link
              href={other.href}
              className="inline-flex items-center gap-1.5 text-fg-muted hover:underline"
            >
              <ArrowLeftRight className="size-4" aria-hidden />
              {other.short}로 이동
            </Link>
          </div>
        </PageHeader>
        <Link
          href={`/compare?pick=${preset.slugs.join(",")}&domain=${domain}#result`}
          className="group flex items-center gap-2 text-sm font-medium text-accent md:block md:rounded-2xl md:border md:border-accent-border md:bg-accent-subtle/50 md:p-5 md:hover:border-accent"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <GitCompareArrows className="size-4" aria-hidden />
            <span className="hidden md:inline">판단 연습 · 주문 관리 시스템</span>
          </span>
          <p className="hidden text-lg font-bold leading-snug text-fg md:mt-2 md:block">
            {example.question}
          </p>
          <span className="inline-flex items-center gap-1.5 group-hover:underline md:mt-3">
            {example.link} <ArrowRight className="size-4" aria-hidden />
          </span>
        </Link>
      </div>
      <ArchitectureBrowser items={items} domain={domain} />
    </PageShell>
  );
}
