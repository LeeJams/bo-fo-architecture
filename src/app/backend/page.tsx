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
          분류가 다르면 서로 대체 관계가 아닙니다. 각 분류 설명에 함께 적어 둔
          &ldquo;비교 가능성&rdquo;을 먼저 읽어 보세요.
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
