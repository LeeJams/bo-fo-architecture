import Link from "next/link";
import { ArrowLeftRight, ArrowRight, Route } from "lucide-react";
import { SUMMARIES } from "@/content/architectures";
import { COMPARISON_BY_ID } from "@/content/comparisons";
import { categoriesOfDomain, domainOf } from "@/content/taxonomy";
import type { DomainId } from "@/content/types";
import { DOMAIN_META } from "@/components/DomainFilter";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/card";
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
  const { label, description } = domainOf(domain);
  const { Icon } = DOMAIN_META[domain];
  const other = domainOf(domain === "frontend" ? "backend" : "frontend");
  const items = SUMMARIES.filter((item) => item.domain === domain);
  const example = CASES[domain];
  const preset = COMPARISON_BY_ID.get(example.comparison)!;

  return (
    <PageShell>
      <div className="mb-7 grid items-center gap-5 md:grid-cols-[1.4fr_1fr] lg:gap-12">
        <PageHeader
          className="mb-0"
          eyebrow={
            <>
              <Icon aria-hidden />
              {categoriesOfDomain(domain).length}개 분류 · {items.length}개 주제
            </>
          }
          title={label}
          lead={description}
        >
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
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
        <Card interactive padding="smUp" asChild className="group border-border-strong">
          <Link href={`/compare?pick=${preset.slugs.join(",")}&domain=${domain}`}>
            <p className="hidden text-sm font-semibold text-accent md:block">
              판단 연습 · 주문 관리 시스템
            </p>
            <p className="font-bold leading-snug md:mt-2 md:text-lg">{example.question}</p>
            <span className="mt-2 flex items-center gap-1.5 text-sm font-medium text-accent group-hover:underline md:mt-4">
              {example.link} <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        </Card>
      </div>
      <ArchitectureBrowser items={items} domain={domain} />
    </PageShell>
  );
}
