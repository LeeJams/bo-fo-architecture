import Link from "next/link";
import { Compass } from "lucide-react";
import { DOMAINS, categoriesOfDomain } from "@/content/taxonomy";
import { byCategory, hrefOf } from "@/content/architectures";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { PageHeader, PageShell } from "@/components/layout/PageShell";

export default function NotFound() {
  return (
    <PageShell size="prose">
      <PageHeader
        eyebrow={
          <>
            <Compass aria-hidden />
            404
          </>
        }
        title="찾는 페이지가 없습니다"
        lead="주소를 확인하거나 아래에서 원하는 주제를 다시 찾아보세요."
      />
      <nav aria-label="다른 페이지로 이동" className="flex flex-wrap gap-3">
        <Button variant="primary" asChild>
          <Link href="/">홈으로</Link>
        </Button>
        {DOMAINS.map((domain) => (
          <Button key={domain.id} asChild>
            <Link href={domain.href}>{domain.short} 검색</Link>
          </Button>
        ))}
        <Button variant="ghost" asChild>
          <Link href="/glossary">용어 사전</Link>
        </Button>
      </nav>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {DOMAINS.map((domain) => (
          <details key={domain.id} className="py-4">
            <summary className="font-semibold hover:text-accent">
              {domain.short} 전체 주제
            </summary>
            {categoriesOfDomain(domain.id).map((category) => (
              <section key={category.id} className="mt-5">
                <h2 className="mb-2 text-sm font-semibold">{category.label}</h2>
                <ul className="flex flex-wrap gap-2">
                  {byCategory(category.id).map((item) => (
                    <li key={item.slug}>
                      <Chip asChild>
                        <Link href={hrefOf(item)}>{item.title}</Link>
                      </Chip>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
        ))}
      </div>
    </PageShell>
  );
}
