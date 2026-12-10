import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 font-semibold">아키텍처 가이드</p>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              모든 설명은 같은 예제 — 주문 관리 시스템(OMS)의 주문 생성 — 을
              기준으로 작성했습니다. 각 아키텍처 페이지 하단에는 실제로 확인한
              자료와 확인일을 표시했습니다. 확인하지 못한 내용은 단정하지 않습니다.
            </p>
          </div>
          <nav aria-label="사이트" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/frontend" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              아키텍처 목록
            </Link>
            <Link href="/compare" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              비교
            </Link>
            <Link href="/paths" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              학습 경로
            </Link>
            <Link href="/exam" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              시험
            </Link>
            <Link href="/glossary" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              용어 사전
            </Link>
          </nav>
        </div>
        <p className="mt-8 border-t border-[var(--border)] pt-6 text-xs text-[var(--fg-subtle)]">
          학습 진도는 브라우저의 로컬 저장소에만 보관됩니다. 회원가입이나 서버
          저장은 없습니다.
        </p>
      </div>
    </footer>
  );
}
