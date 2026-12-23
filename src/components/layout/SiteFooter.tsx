import Link from "next/link";
import { ArrowUp, HardDrive } from "lucide-react";
import { InPageLink } from "./InPageLink";
import { exploreLinks, studyLinks, SiteBrand } from "./navigation";
import { topics } from "./topics";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-bg-subtle">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6">
        <div className="grid gap-6 py-7 md:grid-cols-2 md:gap-10 md:py-9">
          <div>
            <SiteBrand />
            <p className="mt-3 max-w-[26rem] text-sm leading-relaxed text-fg-muted">
              주문 관리 시스템의 화면부터 서버까지, 구조도와 코드로 설계 원리를 배웁니다. 각 글
              끝에서 참고 자료도 확인할 수 있습니다.
            </p>
          </div>
          <nav
            aria-label="사이트"
            className="grid grid-cols-2 gap-x-3 md:justify-self-end md:gap-x-14 lg:gap-x-24 lg:pr-10"
          >
            {[
              { title: "아키텍처 탐색", links: exploreLinks },
              { title: "학습 도구", links: studyLinks },
            ].map(({ title, links }) => (
              <div key={title}>
                <h2 className="mb-1 text-sm font-semibold">{title}</h2>
                <ul>
                  {links.map(({ href, label, Icon }) => {
                    const count = topics.filter((topic) => "/" + topic.domain === href).length;
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          className="inline-flex min-h-10 items-center gap-2 rounded text-sm text-fg-muted hover:text-accent hover:underline md:min-h-8"
                        >
                          <Icon className="size-4 shrink-0" aria-hidden />
                          {label}
                          {count > 0 && (
                            <span className="text-xs tabular-nums text-fg-subtle">
                              {count}
                              <span className="sr-only">개 주제</span>
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border py-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-fg-muted">
            <HardDrive aria-hidden className="mt-0.5 hidden size-4 shrink-0 sm:block" />
            학습 진도와 시험 기록은 이 브라우저에 저장됩니다. 사이트 데이터를 지우면 기록도
            사라집니다.
          </p>
          <InPageLink
            targetId="main"
            className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-bg-elevated px-3 text-xs font-semibold text-fg-muted hover:border-accent-border hover:text-accent"
          >
            <ArrowUp className="size-4" aria-hidden />맨 위로
          </InPageLink>
        </div>
      </div>
    </footer>
  );
}
