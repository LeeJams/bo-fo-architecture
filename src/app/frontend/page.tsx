import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";

import { SUMMARIES } from "@/content/architectures";
import { domainOf } from "@/content/taxonomy";
import { ArchitectureBrowser } from "@/components/architecture/ArchitectureBrowser";
import { Callout } from "@/components/ui/callout";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

const DOMAIN = "frontend" as const;
const OTHER = "backend" as const;

export const metadata: Metadata = {
  title: "프론트엔드 아키텍처",
  description: "화면을 나누는 단위, 상태 관리, 렌더링 방식, 코드 조직, 시스템 경계로 분류한 프론트엔드 아키텍처 목록입니다. 검색과 난이도 필터를 제공합니다.",
  alternates: { canonical: "/frontend" },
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
          같은 화면에도 여러 방식을 함께 쓸 수 있습니다. 예를 들어 주문 목록은 서버에서 미리 그리고 필터 선택은 브라우저에서 관리할 수 있습니다.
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
