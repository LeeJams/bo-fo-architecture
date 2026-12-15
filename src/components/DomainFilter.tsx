import Link from "next/link";
import { Monitor, Server } from "lucide-react";
import type { DomainId } from "@/content/types";
import { Chip } from "@/components/ui/chip";
import { cn } from "@/lib/utils";

/**
 * 영역(프론트엔드·백엔드)으로 거르는 공통 장치.
 *
 * 세 페이지(용어 사전·학습 경로·비교)가 같은 방식으로 거르고, 선택을 모두
 * URL 의 `?domain=` 에 둡니다. 컴포넌트 상태가 아니라 URL 에 두는 이유는
 * 세 가지입니다.
 *
 *   1. 링크를 그대로 공유할 수 있습니다 — "프론트엔드만 걸러 둔 용어 사전".
 *   2. 뒤로 가기가 기대대로 동작합니다.
 *   3. 목록이 서버에서 그려진 채로 남습니다. `useSearchParams` 로 읽으면
 *      Suspense 경계 안쪽이 통째로 브라우저에서 그려져(Next 문서의
 *      "Prerendering" 항목), 본문이 첫 HTML 에서 빠집니다.
 *
 * 대신 이 선택을 쓰는 페이지는 정적 생성에서 요청 시 렌더링으로 바뀝니다.
 * 내용 자체는 그대로 서버에서 그려지므로 보이는 결과와 SEO 는 같습니다.
 */
export type DomainFilter = "all" | DomainId;

export const DOMAIN_FILTERS: { id: DomainFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "frontend", label: "프론트엔드" },
  { id: "backend", label: "백엔드" },
];

/** 색만으로 구분하지 않도록 글자와 아이콘을 함께 씁니다. */
export const DOMAIN_META = {
  frontend: { label: "프론트엔드", tone: "accent", Icon: Monitor },
  backend: { label: "백엔드", tone: "info", Icon: Server },
} as const;

/** `?domain=` 을 읽습니다. 모르는 값은 조용히 '전체'로 둡니다. */
export function parseDomainParam(raw: string | string[] | undefined): DomainFilter {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value === "frontend" || value === "backend" ? value : "all";
}

/** 페이지가 들고 다니는 다른 질의 값을 지키면서 `?domain=` 만 바꿉니다. */
export function domainHref(
  basePath: string,
  domain: DomainFilter,
  keep: Record<string, string | undefined> = {},
) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(keep)) {
    if (value) qs.set(key, value);
  }
  if (domain !== "all") qs.set("domain", domain);
  const q = qs.toString();
  return q ? `${basePath}?${q}` : basePath;
}

export function DomainFilterNav({
  current,
  hrefFor,
  counts,
  className,
  onNavigate,
}: {
  current: DomainFilter;
  /** 각 칸으로 가는 링크. 페이지마다 지켜야 할 질의 값이 다릅니다. */
  hrefFor: (domain: DomainFilter) => string;
  /** 칸마다 보여 줄 개수. 생략하면 숫자를 적지 않습니다. */
  counts?: Record<DomainFilter, number>;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="영역 선택" className={cn("flex flex-wrap gap-1.5 sm:gap-2", className)}>
      {DOMAIN_FILTERS.map((f) => {
        const on = current === f.id;
        return (
          <Chip
            key={f.id}
            state={on ? "on" : "off"}
            className={cn(
              "min-h-10 gap-1 px-2 text-sm sm:gap-1.5 sm:px-3.5",
              on && "border-accent bg-accent font-semibold text-accent-fg",
            )}
            asChild
          >
            <Link
              href={hrefFor(f.id)}
              onNavigate={onNavigate}
              scroll={false}
              aria-current={on ? "true" : undefined}
            >
              {f.label}
              {counts ? (
                <span className={cn("tabular-nums", !on && "text-fg-subtle")}>
                  {counts[f.id]}
                </span>
              ) : null}
            </Link>
          </Chip>
        );
      })}
    </nav>
  );
}
