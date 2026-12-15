import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 font-semibold">아키텍처 가이드</p>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              주문 관리 시스템(OMS)을 예로 들어 화면과 서버가 어떻게 연결되는지 살펴봅니다. 각 문서 하단에서 개념의 근거가 되는 자료를 확인할 수 있습니다.
            </p>
          </div>
          <nav aria-label="사이트" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href="/frontend" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              프론트엔드
            </Link>
            <Link href="/backend" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
              백엔드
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
          학습 진도와 시험 기록은 이 브라우저에 저장됩니다. 사이트 데이터를 지우면 기록도 사라집니다.
        </p>
      </div>
    </footer>
  );
}
