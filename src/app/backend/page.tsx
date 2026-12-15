import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";

import { SUMMARIES } from "@/content/architectures";
import { domainOf } from "@/content/taxonomy";
import { ArchitectureBrowser } from "@/components/architecture/ArchitectureBrowser";
import { Callout } from "@/components/ui/callout";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

const DOMAIN = "backend" as const;
const OTHER = "frontend" as const;

export const metadata: Metadata = {
  title: "백엔드 아키텍처",
  description: "애플리케이션 내부 구조, 시스템 구성, 통신 방식, 데이터 패턴, 시스템 경계로 분류한 백엔드 아키텍처 목록입니다. 검색과 난이도 필터를 제공합니다.",
  alternates: { canonical: "/backend" },
};

export default function Page() {
  const domain = domainOf(DOMAIN);
  const other = domainOf(OTHER);
  const items = SUMMARIES.filter((s) => s.domain === DOMAIN);

  return (
    <PageShell>
      <PageHeader
        title={domain.label}
        tagline={domain.tagline}
        lead={domain.description}
      >
        <Callout tone="info" className="mt-4 max-w-[44rem]">
          한 서비스에 여러 구조를 함께 적용할 수 있습니다. 예를 들어 모듈형 모놀리스 안에서 각 모듈을 계층으로 나눌 수 있습니다.
        </Callout>
        <Link
          href={other.href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          <ArrowLeftRight className="size-4" aria-hidden />
          {other.label} 보러 가기
        </Link>
      </PageHeader>
      <ArchitectureBrowser items={items} domain={DOMAIN} />
    </PageShell>
  );
}
