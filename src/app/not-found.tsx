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
        주소를 확인하거나 아래 목록에서 원하는 주제를 선택해 주세요.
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
          <Link href="/backend">백엔드 검색</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link href="/glossary">용어 사전</Link>
        </Button>
      </div>
    </PageShell>
  );
}
