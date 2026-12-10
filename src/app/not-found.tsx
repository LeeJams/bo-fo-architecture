import Link from "next/link";
import { Compass } from "lucide-react";
import { CATEGORIES } from "@/content/taxonomy";
import { byCategory, hrefForSlug } from "@/content/architectures";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
        <Compass className="size-6 shrink-0 text-[var(--accent)]" aria-hidden />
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
                  <Link
                    href={hrefForSlug(a.slug)}
                    className="inline-block rounded-full border border-[var(--border)] px-3 py-1 text-sm text-[var(--fg-muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                  >
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--border)] pt-6">
        <Link
          href="/"
          className="rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          홈으로
        </Link>
        <Link
          href="/backend"
          className="rounded-[var(--radius)] border border-[var(--border-strong)] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
        >
          검색과 필터로 찾기
        </Link>
        <Link
          href="/glossary"
          className="rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 text-sm text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
        >
          용어 사전
        </Link>
      </div>
    </div>
  );
}
