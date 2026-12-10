import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";

import { SUMMARIES } from "@/content/architectures";
import { domainOf } from "@/content/taxonomy";
import { ArchitectureBrowser } from "@/components/architecture/ArchitectureBrowser";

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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{domain.label}</h1>
        <p className="mt-2 text-[var(--fg-muted)]">{domain.tagline}</p>
        <p className="mt-4 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          {domain.description}
        </p>
        <p className="mt-4 max-w-[44rem] rounded-[var(--radius)] border border-[var(--info-border)] bg-[var(--info-subtle)] px-4 py-3 text-sm leading-relaxed">
          분류가 다르면 서로 대체 관계가 아닙니다. 각 분류 설명에 함께 적어 둔
          &ldquo;비교 가능성&rdquo;을 먼저 읽어 보세요.
        </p>
        <Link
          href={other.href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          <ArrowLeftRight className="size-4" aria-hidden />
          {other.label} 보러 가기
        </Link>
      </header>
      <ArchitectureBrowser items={items} domain={DOMAIN} />
    </div>
  );
}
