import type { Metadata } from "next";
import { GLOSSARY } from "@/content/glossary";
import { parseDomainParam, type DomainFilter } from "@/components/DomainFilter";
import { GlossaryBrowser, type GlossaryEntry } from "./GlossaryBrowser";

/** 공통 용어는 어느 쪽으로 걸러도 함께 보입니다 — 한쪽에서 사라지면 안 되니까요. */
function inFilter(scope: GlossaryEntry["scope"], filter: DomainFilter) {
  return filter === "all" || scope === "shared" || scope === filter;
}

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
  // 검색어도 URL 에 둡니다. 영역을 바꿔도 입력한 말이 남고, 링크를 공유하면
  // 같은 검색 결과가 열립니다. 타자마다 주소를 바꾸지는 않습니다.
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (rawQuery ?? "").slice(0, 100);
  const counts = {
    all: ENTRIES.filter((e) => inFilter(e.scope, "all")).length,
    frontend: ENTRIES.filter((e) => inFilter(e.scope, "frontend")).length,
    backend: ENTRIES.filter((e) => inFilter(e.scope, "backend")).length,
  };

  return (
    <div className="mx-auto max-w-[80rem] px-4 py-10 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">용어 사전</h1>
        <p className="mt-3 max-w-[44rem] leading-relaxed text-[var(--fg-muted)]">
          아키텍처 설명이 어려운 이유는 개념이 어려워서가 아니라, 같은 단어가
          자료마다 다른 뜻으로 쓰이기 때문인 경우가 많습니다. 여기서는 각 용어를
          쉬운 정의 한 줄, 주문 관리 시스템에서의 실제 예시, 그리고 함께 보면 좋은
          페이지로 정리했습니다. 본문 어디에서든 점선 밑줄이 그어진 용어를 누르면
          같은 설명이 그 자리에서 열립니다. 프론트엔드·백엔드로 걸러 볼 수 있고,
          양쪽에서 같은 뜻으로 쓰는 말은 <strong className="font-semibold text-[var(--fg)]">공통</strong>으로
          표시해 어느 쪽으로 걸러도 함께 보여 줍니다.
        </p>

      </header>

      <GlossaryBrowser
        entries={ENTRIES}
        filter={domain}
        counts={counts}
        initialQuery={query}
      />
    </div>
  );
}
