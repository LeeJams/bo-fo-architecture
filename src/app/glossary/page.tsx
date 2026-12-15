import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { GLOSSARY } from "@/content/glossary";
import { parseDomainParam } from "@/components/DomainFilter";
import { GlossaryBrowser, type GlossaryEntry } from "./GlossaryBrowser";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "용어 사전",
  description:
    "컴포넌트, 하이드레이션, 낡음, 렌더링 경계부터 의존성 역전, 포트와 어댑터, 멱등성, 최종 일관성까지 — 프론트엔드와 백엔드 아키텍처를 읽을 때 걸리는 용어를 쉬운 정의와 주문 관리 시스템 예시로 정리했습니다.",
  alternates: { canonical: "/glossary" },
};

const ENTRIES: GlossaryEntry[] = GLOSSARY.map((t) => ({
  id: t.id,
  scope: t.scope ?? "shared",
  term: t.term,
  english: t.english,
  plain: t.plain,
  oms: t.oms,
  notToConfuse: t.notToConfuse,
  related: t.related,
  haystack: [t.term, t.english ?? "", t.plain, t.oms, t.notToConfuse ?? ""]
    .join(" ")
    .toLowerCase(),
}));

export default async function GlossaryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const domain = parseDomainParam(params.domain);
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").slice(0, 100);

  return (
    <PageShell>
      <PageHeader
        className="mb-6"
        eyebrow={
          <>
            <BookOpen aria-hidden />
            주문 관리 예시로 배우는 용어 {ENTRIES.length}개
          </>
        }
        title="용어 사전"
        lead="용어의 뜻과 실제 쓰임을 함께 살펴보세요. 학습 중에는 점선 밑줄을 누르면 설명이 열립니다."
      />

      <GlossaryBrowser entries={ENTRIES} filter={domain} key={query} initialQuery={query} />
    </PageShell>
  );
}
