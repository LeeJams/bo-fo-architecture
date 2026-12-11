import Link from "next/link";
import { Compass } from "lucide-react";
import { CATEGORIES } from "@/content/taxonomy";
import { byCategory, hrefForSlug } from "@/content/architectures";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { PageShell } from "@/components/layout/PageShell";

export default function NotFound() {
  return (
    <PageShell size="prose">
      <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
        <Compass className="size-7 shrink-0 text-[var(--accent)]" aria-hidden />
        찾는 페이지가 없습니다
      </h1>
      <p className="mt-3 leading-relaxed text-[var(--fg-muted)]">
        주소가 바뀌었거나 잘못 입력되었을 수 있습니다. 이 사이트의 모든 아키텍처
        페이지는 아래 목록에 있습니다 — &lsquo;준비 중&rsquo;인 항목은 없으므로,
        찾는 주제가 목록에 있다면 내용도 반드시 있습니다.
      </p>

      <div className="mt-8 space-y-5">
        {CATEGORIES.map((cat) => (
          <section key={cat.id} aria-labelledby={`nf-${cat.id}`}>
            <h2
              id={`nf-${cat.id}`}
              className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-subtle)]"
            >
              {cat.label}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {byCategory(cat.id).map((a) => (
                <li key={a.slug}>
                  <Chip asChild>
                    <Link href={hrefForSlug(a.slug)}>{a.title}</Link>
                  </Chip>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--border)] pt-6">
        <Button variant="primary" asChild>
          <Link href="/">홈으로</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/backend">검색과 필터로 찾기</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/glossary">용어 사전</Link>
        </Button>
      </div>
    </PageShell>
  );
}
